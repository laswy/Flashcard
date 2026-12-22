// Đọc một từ bằng giọng tiếng Anh có sẵn trong máy, và nhớ chế độ tự đọc
const AUTO_KEY = "vocab-pet-auto";
let autoNow = false;
try { autoNow = localStorage.getItem(AUTO_KEY) === "1"; } catch {}
function autoOn() { return autoNow; }
function setAuto(on) {
  autoNow = on;
  try { localStorage.setItem(AUTO_KEY, on ? "1" : "0"); } catch {}
}
addEventListener("storage", e => { if (e.key === AUTO_KEY) autoNow = e.newValue === "1"; });

let line = null;   // giữ lại câu đang đọc: vài trình duyệt bỏ mất sự kiện "end" nếu nó bị dọn
function hush() { line = null; window.speechSynthesis?.cancel(); }
function speak(word, { ended, failed } = {}) {
  if (!("speechSynthesis" in window)) { failed?.("unsupported"); return; }
  hush();
  const mine = line = new SpeechSynthesisUtterance(word), voices = speechSynthesis.getVoices();
  const like = lang => voices.find(v => v.lang.replace("_", "-") === lang && v.default) ?? voices.find(v => v.lang.replace("_", "-") === lang);
  mine.lang = "en-US";   // phiên âm trong danh sách là giọng Mỹ
  mine.voice = like("en-US") ?? like("en-GB") ?? null;
  mine.rate = 0.9;
  mine.onend = () => { if (line === mine) ended?.(); };
  mine.onerror = e => { if (line === mine) failed?.(e.error); };   // bị câu sau chen ngang thì không phải lỗi
  speechSynthesis.speak(mine);
}
window.speechSynthesis?.getVoices();   // gọi trước để trình duyệt nạp danh sách giọng
