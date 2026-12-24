// Các kiểu câu hỏi chỉ có trên bản web: nghe rồi chọn nghĩa, xem nghĩa rồi chọn từ, xem nghĩa rồi gõ từ.
// Từ mới gặp thì luôn hỏi kiểu cũ (xem từ, chọn nghĩa). Lần thứ hai và khi ôn thì đổi kiểu.
const KINDS_KEY = "vocab-pet-kinds";
const KINDS = { listen: "Nghe rồi chọn nghĩa", pick: "Xem nghĩa rồi chọn từ", type: "Xem nghĩa rồi gõ từ" };
let voice = "speechSynthesis" in window;
function noVoice() { voice = false; }
const kindsOn = () => { const saved = store.get(KINDS_KEY); return saved === null ? Object.keys(KINDS) : saved.split(",").filter(k => KINDS[k]); };
globalThis.kindFor = (s, word) => {
  const kinds = kindsOn().filter(k => k !== "listen" || voice);
  if (!kinds.length || (s.batch.includes(word) && !s.hits[word])) return undefined;
  return any(kinds);
};
const hiding = quiz => !!quiz?.kind && quiz.miss === undefined;   // từ tiếng Anh đang được giấu

const draft = { text: "", at: 0 };   // chữ đang gõ
const plain = text => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const typedRight = (text, word) => plain(text) === plain(wordAt(word)[0]);
const typing = () => document.activeElement?.closest("#widget input") && state.quiz?.kind === "type" && hiding(state.quiz) && draft.at === state.quiz.at && asking(context());
function focusInput() { if (state.quiz?.kind === "type" && hiding(state.quiz)) stage.querySelector("input")?.focus({ preventScroll: true }); }
function send(give) {
  const quiz = state.quiz, text = draft.text.trim();
  if (!quiz || (!text && !give)) return;
  quiz.typed = give ? "" : text;
  draft.at = 0;   // cho vẽ lại
  tap("answer", { pick: !give && typedRight(text, quiz.word) ? quiz.word : -1 });
}
const hintOf = word => word.split(" ").map(part => [...part].map((c, i) => (i && /[a-z]/i.test(c) ? "·" : c)).join(" ")).join("   ");

globalThis.askView = (ctx, { col, head, lesson, means, hear, stop, gap, LOW, grid }) => {
  const quiz = ctx.state.quiz, [en, , vi] = wordAt(quiz.word), open = hiding(quiz), top = (left, ...right) => HStack({ align: "top", spacing: 8, ...WIDE }, VStack({ align: "leading", spacing: 4, ...LEFT }, left), right);
  const action = (label, tapped, strong) => Button({ tap: tapped }, HStack({ ...WIDE, height: 40, clip: "capsule", ...(strong ? { background: INK } : { border: { color: { color: INK, opacity: 0.2 }, width: 1 } }) }, t(label, 15, "semibold", strong ? { color: P("#FFC79B", "#3C1E01") } : {})));
  if (!open) return VStack(col, head, gap(12), top(lesson, hear, stop), means(20, { padding: { top: 6 }, lineLimit: 2 }), quiz.typed ? second("Bạn gõ: " + quiz.typed, 17, { padding: { top: 12 }, ...LEFT }) : null, gap(12),
    quiz.kind === "type" ? VStack({ margin: LOW, ...WIDE }, action("Tiếp tục", () => tap("answer", {}), true)) : grid(quiz.picks));
  if (quiz.kind === "listen") return VStack(col, head, gap(12), top(second(KINDS.listen, 17), stop), gap(12), Button({ tap: () => speak(en) }, HStack({ ...WIDE, height: 72, spacing: 8, cornerRadius: 20, border: { color: { color: INK, opacity: 0.2 }, width: 1 } }, Icon("speaker-high", { font: 28, color: INK }), t("Nghe lại", 20, "semibold"))), gap(12), grid(quiz.picks));
  const asked = t(vi, 28, "bold", { color: accent, lineLimit: 2, textAlign: "left", ...LEFT });
  if (quiz.kind === "pick") return VStack(col, head, gap(12), top([second("Từ nào có nghĩa là", 17), asked], stop), gap(12), grid(quiz.picks));
  if (draft.at !== quiz.at) Object.assign(draft, { text: "", at: quiz.at });
  // ô gõ nằm cao, để bàn phím điện thoại không che
  return VStack(col, head, VStack({ height: 12 }), top([second("Gõ từ tiếng Anh có nghĩa là", 17), asked, second(hintOf(en), 17, { minScale: 0.5, padding: { top: 4 }, ...LEFT })], stop), VStack({ height: 12 }),
    Input({ draft, name: "Từ tiếng Anh", hint: "Gõ ở đây", height: 48, maxWidth: "infinity", enter: () => send() }), Spacer({ minLength: 12 }),
    HStack({ spacing: 8, margin: LOW, ...WIDE }, action("Không nhớ", () => send(true)), action("Trả lời", () => send(), true)));
};
