// Trang nghe phát âm mà widget iPhone mở: say.html#<từ>
const $ = id => document.getElementById(id);
function show() {
  let asked = "";
  try { asked = decodeURIComponent(window.location.hash.slice(1)); } catch {}
  const found = WORDS.find(w => w[0] === asked);
  $("word").textContent = found ? found[0] : "Không thấy từ này";
  $("sound").textContent = found ? "/" + found[1] + "/" : "";
  $("meaning").textContent = found ? found[2] : "";
  $("play").hidden = !found;
  $("play").onclick = () => { if (!speak(found[0])) $("note").textContent = "Trình duyệt này không đọc được phát âm."; };
  if (found) speak(found[0]);   // Safari thường chặn tiếng khi chưa chạm, khi đó bấm Nghe
}
addEventListener("hashchange", show);
show();
