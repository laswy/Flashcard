// Trang nghe phát âm mà widget iPhone mở: say.html#<từ>/<số thứ tự các từ đang học>[/quiz][/auto]
// Tự đọc: đọc lần lượt từ đang xem và các từ đang học, hết thì quay lại từ đầu
const $ = id => document.getElementById(id);
const PAUSE = 3000, STUCK = 8000;   // nghỉ giữa hai từ. Safari đôi khi không báo đã đọc xong, quá STUCK thì đi tiếp
let words = [], at = 0, secret = false, timer = 0, awake = null;

function draw() {
  const word = words[at], on = autoOn();
  $("word").textContent = word ? word[0] : "Không thấy từ này";
  $("sound").textContent = word ? "/" + word[1] + "/" : "";
  $("meaning").textContent = word && !secret ? word[2] : "";
  $("play").hidden = $("auto").hidden = !word;
  $("auto").textContent = on ? "Tự đọc: bật" : "Tự đọc: tắt";
  $("auto").setAttribute("aria-pressed", on);
}
async function keepAwake(on) {   // màn hình tắt thì Safari ngừng đọc
  try {
    if (on && !awake) { awake = await navigator.wakeLock?.request("screen"); awake?.addEventListener("release", () => { awake = null; }); }
    if (!on) await awake?.release();
  } catch {}
}
function next() { at = (at + 1) % words.length; draw(); read(); }
function read() {
  clearTimeout(timer);
  if (!words.length) return;
  $("note").textContent = "";
  if (autoOn()) timer = setTimeout(next, STUCK);
  speak(words[at][0], {
    ended: () => { if (autoOn()) { clearTimeout(timer); timer = setTimeout(next, PAUSE); } },
    failed: why => {
      clearTimeout(timer);
      $("note").textContent = why === "not-allowed" ? "Bấm Nghe để bắt đầu." : "Trình duyệt này không đọc được phát âm.";
    },
  });
  keepAwake(autoOn());
}
function open() {
  const [first, list = "", ...rest] = window.location.hash.slice(1).split("/");
  let asked = "";
  try { asked = decodeURIComponent(first); } catch {}
  const word = Object.values(vocab()).find(w => w[0] === asked), more = list.split(",").filter(Boolean).map(i => vocab()[i]).filter(w => w && w !== word);
  words = word ? [word, ...more] : [];
  at = 0;
  secret = rest.includes("quiz");
  if (rest.includes("auto")) setAuto(true);
  draw();
  read();
}
$("play").onclick = read;
$("auto").onclick = () => {
  setAuto(!autoOn());
  draw();
  if (autoOn()) read(); else { clearTimeout(timer); hush(); keepAwake(false); }
};
document.addEventListener("visibilitychange", () => { if (!document.hidden && autoOn()) read(); });
addEventListener("hashchange", open);
loadWords().then(open);
