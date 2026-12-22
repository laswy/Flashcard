// Nơi giữ tiến độ chung của widget iPhone và bản web. Mỗi mã đồng bộ là một ô lưu riêng.
//   GET /s/<mã>                          -> { v, state }          v = 0: chưa có gì
//   PUT /s/<mã>  { base, state }         -> { v }                 đã lưu
//                                        -> 409 { v, state }      nơi khác vừa lưu trước: ghép lại rồi gửi lần nữa
// Luật chơi nằm hết trong widget.js, máy chủ chỉ so số phiên bản.
import { DurableObject } from "cloudflare:workers";

const MOST = 32 * 1024;   // ký tự
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, PUT", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" };
const reply = (status, body) => Response.json(body, { status, headers: { ...CORS, "Cache-Control": "no-store" } });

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
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const code = new URL(request.url).pathname.match(/^\/s\/([A-Za-z0-9_-]{16,64})$/)?.[1];
    if (!code) return reply(404, { error: "not found" });
    const save = env.SAVES.getByName(code);
    if (request.method === "GET") return reply(200, await save.read());
    if (request.method !== "PUT") return reply(405, { error: "GET or PUT" });

    const text = await request.text();
    if (text.length > MOST) return reply(413, { error: "too large" });
    let body;
    try { body = JSON.parse(text); } catch { return reply(400, { error: "not JSON" }); }
    if (!Number.isInteger(body?.base) || !body.state || typeof body.state !== "object" || Array.isArray(body.state)) return reply(400, { error: "needs base and state" });
    const { saved, ...rest } = await save.write(body.base, body.state);
    return reply(saved ? 200 : 409, rest);
  },
};
