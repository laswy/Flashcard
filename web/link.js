// Nối với máy chủ: bằng tài khoản, hoặc bằng liên kết đồng bộ cũ có #sync=<địa chỉ ô lưu> (widget iPhone dùng cách này).
// Thêm &known=<số từ đã thuộc> để đặt điểm xuất phát, chỉ dùng khi máy chủ còn trống.
const SERVER = window.location.hostname === "localhost" ? "http://localhost:8787" : "https://vocab-pet-sync.mrghost889.workers.dev";
const LINK_KEY = "vocab-pet-sync", ACCOUNT_KEY = "vocab-pet-account", WELCOME_KEY = "vocab-pet-welcome", GUEST_SAVE = "vocab-pet-state";
const store = {   // trình duyệt chặn lưu: vẫn học được, tải lại thì mất
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); return true; } catch { return false; } },
  drop(key) { try { localStorage.removeItem(key); } catch {} },
};
const saveKey = who => (who ? `${GUEST_SAVE}:${who.name}:${who.save}` : GUEST_SAVE);   // mỗi tài khoản một ngăn riêng trong máy
let ACCOUNT = null;   // { name, token, save }
try { ACCOUNT = JSON.parse(store.get(ACCOUNT_KEY)); } catch {}

const asked = new URLSearchParams(window.location.hash.slice(1));
const askedLink = /^(https:\/\/|http:\/\/localhost[:/])/.test(asked.get("sync") ?? "") ? asked.get("sync") : "";
const START_KNOWN = ACCOUNT ? 0 : Number(asked.get("known")) || 0;
const OFFERED_LINK = ACCOUNT ? askedLink : "";   // đã đăng nhập thì hỏi trước khi đổi tiến độ
if (askedLink && !ACCOUNT) store.set(LINK_KEY, askedLink);
if (asked.has("sync")) history.replaceState(null, "", window.location.pathname);   // không để địa chỉ nằm lại trên thanh địa chỉ

const SAVE_KEY = saveKey(ACCOUNT);
if (ACCOUNT) {
  globalThis.SYNC_URL = SERVER + "/me";
  globalThis.SYNC_HEADERS = { Authorization: "Bearer " + ACCOUNT.token };
} else {
  globalThis.SYNC_URL = store.get(LINK_KEY) ?? "";
  if (!globalThis.SYNC_URL && !store.get(GUEST_SAVE)) store.set(WELCOME_KEY, "1");   // lần đầu mở app
}
globalThis.sleep = ms => new Promise(done => setTimeout(done, ms));
