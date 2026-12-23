// Tài khoản: mỗi tên là một ô riêng, giữ mật khẩu đã băm, các máy đang đăng nhập và mã của ô lưu tiến độ.
// Mật khẩu, mã khôi phục và khóa đăng nhập không bao giờ được lưu nguyên văn.
import { DurableObject } from "cloudflare:workers";

const TRIES = 10, LOCK = 15 * 60000;   // sai 10 lần thì khóa đăng nhập 15 phút
const MOST_DEVICES = 20, MOST_WIDGETS = 5;
const ROUNDS = 6;                      // mỗi vòng 100.000 lần PBKDF2, là mức cao nhất Workers cho một lần gọi
const CODE_LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";   // bỏ chữ dễ nhầm: I L O 0 1

const b64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
const secret = size => b64(crypto.getRandomValues(new Uint8Array(size)));
const sha = async text => b64(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))));
async function stretch(password, salt) {
  let bytes = new TextEncoder().encode(password.normalize("NFC"));
  for (let i = 0; i < ROUNDS; i++) {
    const key = await crypto.subtle.importKey("raw", bytes, "PBKDF2", false, ["deriveBits"]);
    bytes = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256));
  }
  return b64(bytes);
}
function same(a, b) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  return x.length === y.length && crypto.subtle.timingSafeEqual(x, y);
}
function newRecovery() {   // 20 chữ, viết thành 5 nhóm
  let out = "";
  while (out.length < 20) for (const n of crypto.getRandomValues(new Uint8Array(32))) if (n < 248 && out.length < 20) out += CODE_LETTERS[n % 31];
  return out.match(/.{4}/g).join("-");
}
const plain = code => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
const fail = (status, error) => ({ status, body: { error } });
const done = body => ({ status: 200, body });

export class Account extends DurableObject {
  load() { return this.ctx.storage.get("account"); }
  store(account) { return this.ctx.storage.put("account", account); }

  async lock(password) { const salt = secret(16); return { salt, hash: await stretch(password, salt) }; }
  async mayTry() {   // đếm trước khi thử, để nhiều lần thử cùng lúc không lọt qua
    const now = Date.now(), old = await this.ctx.storage.get("tries"), tries = old && old.until > now ? old : { n: 0, until: now + LOCK };
    if (tries.n >= TRIES) return false;
    await this.ctx.storage.put("tries", { ...tries, n: tries.n + 1 });
    return true;
  }
  async proves(account, password) {   // null: bị khóa tạm
    if (!(await this.mayTry())) return null;
    const right = same(await stretch(password, account.salt), account.hash);
    if (right) await this.ctx.storage.delete("tries");
    return right;
  }
  async enter(change) {   // thêm một máy đăng nhập. Đọc lại tài khoản ngay trước khi ghi, vì lúc băm mật khẩu có thể có việc khác chen vào
    const key = secret(32), hash = await sha(key), account = await this.load();
    if (!account) return null;
    Object.assign(account, change);
    account.devices = [...account.devices, hash].slice(-MOST_DEVICES);
    await this.store(account);
    return { name: account.name, token: account.name + "." + key, save: (await sha(account.code)).slice(0, 12) };
  }

  async create(name, password, code) {
    if (await this.load()) return fail(409, "taken");
    const recovery = newRecovery(), account = { name, ...(await this.lock(password)), recovery: await sha(plain(recovery)), devices: [], code: code ?? secret(32), own: !code };
    if (await this.load()) return fail(409, "taken");
    await this.store(account);
    return { ...done({ ...(await this.enter()), recovery, kept: !!code }), code: account.code };
  }
  async signIn(password) {
    const account = await this.load();
    if (!account) return fail(403, "wrong");
    const right = await this.proves(account, password);
    if (right === null) return fail(429, "locked");
    const entered = right && (await this.enter());
    return entered ? done(entered) : fail(403, "wrong");
  }
  async reset(recovery, password) {   // đặt lại mật khẩu, mọi máy khác bị đăng xuất, mã cũ hết hiệu lực
    const account = await this.load();
    if (!account) return fail(403, "wrong-code");
    if (!(await this.mayTry())) return fail(429, "locked");
    if (!same(await sha(plain(recovery)), account.recovery)) return fail(403, "wrong-code");
    const next = newRecovery(), change = { ...(await this.lock(password)), recovery: await sha(plain(next)), devices: [], widgets: [] };
    if ((await this.load())?.recovery !== account.recovery) return fail(403, "wrong-code");
    const entered = await this.enter(change);
    await this.ctx.storage.delete("tries");
    return done({ ...entered, recovery: next });
  }

  async who(key) {   // -> mã ô lưu, hoặc null nếu máy này chưa đăng nhập
    const hash = await sha(key), account = await this.load();
    const widget = !!account?.widgets?.includes(hash);
    return widget || account?.devices.includes(hash) ? { name: account.name, code: account.code, save: (await sha(account.code)).slice(0, 12), widget } : null;
  }
  async widget() {   // khóa riêng cho tiện ích: chỉ đọc và ghi tiến độ, không đổi được tài khoản
    const key = secret(32), hash = await sha(key), account = await this.load();
    account.widgets = [...(account.widgets ?? []), hash].slice(-MOST_WIDGETS);
    await this.store(account);
    return account.name + "." + key;
  }
  async leave(key) {
    const hash = await sha(key), account = await this.load();
    if (!account) return;
    account.devices = account.devices.filter(d => d !== hash);
    await this.store(account);
  }
  async link(code) {   // chuyển sang một ô lưu có sẵn, ví dụ ô của widget. Trả về ô cũ để dọn nếu là ô riêng của tài khoản
    const account = await this.load(), old = account.own && account.code !== code ? account.code : null;
    await this.store({ ...account, code, own: account.own && account.code === code });
    return { save: (await sha(code)).slice(0, 12), old };
  }
  async renew(password) {
    const account = await this.load(), right = await this.proves(account, password);
    if (!right) return right === null ? fail(429, "locked") : fail(403, "wrong");
    const recovery = newRecovery(), hash = await sha(plain(recovery));
    await this.store({ ...(await this.load()), recovery: hash });
    return done({ recovery });
  }
  async remove(password) {
    const account = await this.load(), right = await this.proves(account, password);
    if (!right) return right === null ? fail(429, "locked") : fail(403, "wrong");
    await this.ctx.storage.deleteAll();
    return { ...done({}), old: account.own ? account.code : null };   // ô của widget thì giữ lại cho widget
  }
}
