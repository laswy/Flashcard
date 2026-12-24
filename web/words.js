// Tải cả kho 10.000 từ cho bản web. Chưa tải được thì widget.js dùng tạm vài từ có sẵn.
async function loadWords() {
  if (globalThis.BOOK) return;
  try {
    const r = await fetch("widget-vocab/words.txt?v=11");
    if (r.ok) globalThis.BOOK = (await r.text()).trim().split("\n").map(line => line.split("|"));
  } catch (e) { console.log("words", e); }
}
