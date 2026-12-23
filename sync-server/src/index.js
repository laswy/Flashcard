// Nơi giữ tiến độ chung của widget iPhone và app web.
//   GET /s/<mã>                          -> { v, state }          v = 0: chưa có gì
//   PUT /s/<mã>  { base, state }         -> { v }                 đã lưu
//                                        -> 409 { v, state }      nơi khác vừa lưu trước: ghép lại rồi gửi lần nữa
//   GET, PUT /me                         như trên, cho ô lưu của tài khoản đang đăng nhập
//   POST /account/new, in, reset         -> { name, token, save }, các lần sau gửi kèm Authorization: Bearer <token>
//   GET /account, POST /account/out, widget, link, recovery, delete      cần đăng nhập
// Luật chơi nằm hết trong widget.js, máy chủ chỉ so số phiên bản.
import { DurableObject } from "cloudflare:workers";
export { Account } from "./account.js";

const MOST = 32 * 1024;   // ký tự
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, PUT, POST", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Max-Age": "86400" };
const reply = (status, body) => Response.json(body, { status, headers: { ...CORS, "Cache-Control": "no-store" } });
const CODE = /^[A-Za-z0-9_-]{16,64}$/;
const isObject = x => !!x && typeof x === "object" && !Array.isArray(x);
const goodName = s => typeof s === "string" && /^[a-z0-9_]{3,20}$/.test(s);
const goodPassword = s => typeof s === "string" && s.length >= 8 && s.length <= 128;

export class Save extends DurableObject {
  async read() {
    return (await this.ctx.storage.get("save")) ?? { v: 0, state: null };
  }
  async write(base, state) {
    const now = await this.read();
    if (now.v !== base) return { saved: false, ...now };
    await this.ctx.storage.put("save", { v: base + 1, state });
    return { saved: true, v: base + 1 };
  }
  async wipe() { await this.ctx.storage.deleteAll(); }
}

async function bodyOf(request) {   // -> { body } hoặc { error }
  const text = await request.text();
  if (text.length > MOST) return { error: reply(413, { error: "too large" }) };
  try {
    const body = JSON.parse(text);
    if (isObject(body)) return { body };
  } catch {}
  return { error: reply(400, { error: "not JSON" }) };
}

async function progress(request, save) {
  if (request.method === "GET") return reply(200, await save.read());
  if (request.method !== "PUT") return reply(405, { error: "GET or PUT" });
  const { body, error } = await bodyOf(request);
  if (error) return error;
  if (!Number.isInteger(body.base) || !isObject(body.state)) return reply(400, { error: "needs base and state" });
  const { saved, ...rest } = await save.write(body.base, body.state);
  return reply(saved ? 200 : 409, rest);
}

async function open(request, env, step) {   // các bước chưa cần đăng nhập
  const { success } = await env.LIMIT.limit({ key: request.headers.get("CF-Connecting-IP") ?? "" });
  if (!success) return reply(429, { error: "busy" });
  const { body, error } = await bodyOf(request);
  if (error) return error;
  if (!goodName(body.name)) return reply(400, { error: "name" });
  if (!goodPassword(body.password)) return step === "in" ? reply(403, { error: "wrong" }) : reply(400, { error: "password" });
  const account = env.ACCOUNTS.getByName(body.name);
  let got;
  if (step === "in") got = await account.signIn(body.password);
  if (step === "reset") got = await account.reset(String(body.recovery ?? ""), body.password);
  if (step === "new") {   // máy đang nối với một ô lưu có tiến độ thì tài khoản nhận luôn ô đó
    const kept = typeof body.code === "string" && CODE.test(body.code) && (await env.SAVES.getByName(body.code).read()).v > 0;
    got = await account.create(body.name, body.password, kept ? body.code : null);
    // lưu tiến độ học thử ngay lúc này, để máy khác đăng nhập trước cũng không ghi đè ô trống
    if (got.code && !kept && isObject(body.state)) await env.SAVES.getByName(got.code).write(0, body.state);
  }
  return reply(got.status, got.body);
}

async function inside(request, env, path) {
  const [, name, key] = request.headers.get("Authorization")?.match(/^Bearer ([a-z0-9_]{3,20})\.([A-Za-z0-9_-]{43})$/) ?? [];
  const account = name && env.ACCOUNTS.getByName(name), me = account && (await account.who(key));
  if (!me) return reply(401, { error: "signed out" });
  if (path === "/me") return progress(request, env.SAVES.getByName(me.code));
  if (me.widget) return reply(403, { error: "widget key" });
  if (path === "/account") return request.method === "GET" ? reply(200, { name: me.name, save: me.save }) : reply(405, { error: "GET" });
  if (request.method !== "POST") return reply(405, { error: "POST" });
  if (path === "/account/widget") return reply(200, { token: await account.widget() });
  if (path === "/account/out") { await account.leave(key); return reply(200, {}); }

  const { body, error } = await bodyOf(request);
  if (error) return error;
  if (path === "/account/link") {
    if (typeof body.code !== "string" || !CODE.test(body.code) || !(await env.SAVES.getByName(body.code).read()).v) return reply(404, { error: "no-progress" });
    const { save, old } = await account.link(body.code);
    if (old) await env.SAVES.getByName(old).wipe();
    return reply(200, { save });
  }
  if (!goodPassword(body.password)) return reply(403, { error: "wrong" });
  if (path === "/account/recovery") { const got = await account.renew(body.password); return reply(got.status, got.body); }
  const got = await account.remove(body.password);   // /account/delete
  if (got.old) await env.SAVES.getByName(got.old).wipe();
  return reply(got.status, got.body);
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const path = new URL(request.url).pathname, code = path.match(/^\/s\/(.+)$/)?.[1];
    if (code && CODE.test(code)) return progress(request, env.SAVES.getByName(code));
    const step = path.match(/^\/account\/(new|in|reset)$/)?.[1];
    if (step) return request.method === "POST" ? open(request, env, step) : reply(405, { error: "POST" });
    if (path === "/me" || /^\/account(\/(out|widget|link|recovery|delete))?$/.test(path)) return inside(request, env, path);
    return reply(404, { error: "not found" });
  },
};
