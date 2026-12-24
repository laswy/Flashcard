// Màn hình "Từ của tôi": từ đang học, đã thuộc, hay sai, và tìm trong cả kho.
"use strict";   // để các hàm trong khối dưới đây không đè lên hàm cùng tên của tệp khác, như draw()
{
  const sheet = document.getElementById("words"), PAGE = 50, OFTEN = 2;   // sai từ 2 lần là hay sai
  const fold = text => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const TABS = {
    learning: ["Đang học", () => state.batch, "Chưa có từ nào đang học."],
    known: ["Đã thuộc", () => { const ids = learnedIds(state), at = i => state.review?.[i] ?? Infinity; return ids.sort((a, b) => (at(a) === at(b) ? a - b : at(a) - at(b))); }, "Chưa thuộc từ nào. Trả lời đúng 2 lần là thuộc."],
    wrong: ["Hay sai", () => Object.entries(state.miss ?? {}).filter(([, n]) => n >= OFTEN).sort((a, b) => b[1] - a[1]).map(([i]) => +i), "Chưa có từ nào sai từ 2 lần."],
  };
  let tab = "learning", limit = PAGE, folded = null;
  function search(text) {   // từ đúng y đứng trước, rồi từ bắt đầu bằng chữ đang tìm, rồi nghĩa đúng, rồi phần còn lại
    const words = vocab(), q = fold(text), found = [[], [], [], []];
    folded ??= Object.entries(words).map(([i, w]) => [+i, fold(w[0]), fold(w[2])]);
    for (const [i, en, vi] of folded) {
      const rank = en === q ? 0 : en.startsWith(q) ? 1 : vi.split(",").some(x => x.trim() === q) ? 2 : en.includes(q) || vi.includes(q) ? 3 : -1;
      if (rank >= 0) found[rank].push(i);
    }
    return found.flat();
  }
  const make = (tag, props, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
  function statusOf(i, known) {
    const miss = state.miss?.[i], often = miss >= OFTEN ? ` · sai ${miss} lần` : "";
    if (state.batch.includes(i)) return `Đang học, đúng ${state.hits[i] || 0}/${HITS}${often}`;
    if (!known.has(i)) return "Chưa học";
    const mark = state.review?.[i];
    if (mark === undefined) return "Đã thuộc hẳn";
    return (dueDay(mark) <= dayOf(Date.now()) ? "Cần ôn hôm nay" : "Ôn ngày " + dateOf(dueDay(mark)).toLocaleDateString("vi-VN", { timeZone: "UTC", day: "numeric", month: "numeric" })) + often;
  }
  function row(i, known) {
    const [en, ipa, vi] = wordAt(i), learning = state.batch.includes(i), told = known.has(i);
    const button = (label, op, name) => make("button", { type: "button", textContent: label, ariaLabel: `${name ?? label}: ${en}`, onclick: () => pick(op) });
    return make("li", {},
      make("div", {}, make("strong", { textContent: en, lang: "en" }), make("small", { textContent: ` /${ipa}/` }), make("div", { textContent: vi }), make("small", { textContent: statusOf(i, known) })),
      make("div", { className: "acts" }, make("button", { type: "button", textContent: "Nghe", ariaLabel: "Nghe: " + en, onclick: () => speak(en) }),
        ...(learning ? [] : [button(told ? "Học lại" : "Học", { learn: i })]), ...(told ? [] : [button("Đã biết", { skip: i }, "Đã biết, bỏ qua")])));
  }
  function pick(op) {
    const word = op.learn ?? op.skip, at = sheet.scrollTop;
    if (state.quiz?.word === word) state.quiz = null;
    change(op);
    draw();
    sheet.scrollTop = at;
  }
  function draw() {
    const text = sheet.querySelector("input").value.trim(), ids = (text ? search(text) : TABS[tab][1]()).filter(has), known = new Set(learnedIds(state));
    for (const b of sheet.querySelectorAll("[data-tab]")) {
      b.setAttribute("aria-pressed", !text && b.dataset.tab === tab);
      b.textContent = `${TABS[b.dataset.tab][0]} ${TABS[b.dataset.tab][1]().length.toLocaleString("vi-VN")}`;
    }
    sheet.querySelector("[role=status]").textContent = ids.length ? (text ? `Tìm thấy ${ids.length.toLocaleString("vi-VN")} từ` : "") : text ? "Không có từ này trong kho." : TABS[tab][2];
    sheet.querySelector("ul").replaceChildren(...ids.slice(0, limit).map(i => row(i, known)));
    sheet.querySelector("[data-more]").hidden = ids.length <= limit;
  }
  sheet.innerHTML = `<div class="top"><h1>Từ của tôi</h1><button type="button" data-close>Đóng</button></div>
    <input type="search" placeholder="Tìm từ tiếng Anh hoặc tiếng Việt" aria-label="Tìm từ" autocomplete="off" autocapitalize="none" spellcheck="false">
    <div class="picks">${Object.keys(TABS).map(k => `<button type="button" data-tab="${k}"></button>`).join("")}</div>
    <p role="status"></p><ul></ul><button type="button" data-more>Xem thêm</button>`;
  sheet.querySelector("input").oninput = () => { limit = PAGE; draw(); };
  sheet.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if ("close" in b.dataset) sheet.close();
    if ("more" in b.dataset) { limit += PAGE; draw(); }
    if (b.dataset.tab) { tab = b.dataset.tab; limit = PAGE; sheet.querySelector("input").value = ""; draw(); }
  });
  document.getElementById("mine").onclick = () => { limit = PAGE; draw(); sheet.showModal(); sheet.scrollTop = 0; };
}
