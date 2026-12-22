// Nối với máy chủ đồng bộ. Mở trang một lần bằng liên kết có #sync=<địa chỉ ô lưu>, trình duyệt sẽ nhớ.
// Thêm &known=<số từ đã thuộc> để đặt điểm xuất phát, chỉ dùng khi máy chủ còn trống.
const LINK_KEY = "vocab-pet-sync";
const asked = new URLSearchParams(window.location.hash.slice(1));
const START_KNOWN = Number(asked.get("known")) || 0;
if (/^(https:\/\/|http:\/\/localhost[:/])/.test(asked.get("sync") ?? "")) {
  try { localStorage.setItem(LINK_KEY, asked.get("sync")); } catch {}
}
if (asked.has("sync")) history.replaceState(null, "", window.location.pathname);   // không để địa chỉ nằm lại trên thanh địa chỉ
try { globalThis.SYNC_URL = localStorage.getItem(LINK_KEY) ?? ""; } catch {}
globalThis.sleep = ms => new Promise(done => setTimeout(done, ms));
