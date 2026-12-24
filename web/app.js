// Chạy widget-vocab/widget.js trên trình duyệt: giữ trạng thái, gọi hành động khi chạm, vẽ lại theo giờ.
const FAMILY = "extraLarge", WIDTH = 342, HEIGHT = 554, EDGE = 16;
const stage = document.getElementById("widget");
let drawn = "", readWord = -1, ready = false;   // ready: đã tải xong kho từ
globalThis.NO_BURST_LIMIT = true;   // chỉ iOS mới giới hạn số hình của một đợt nhanh
globalThis.AUTO_LABEL = () => (autoOn() ? "Tự đọc: bật" : "Tự đọc: tắt");
function toggleAuto() {
  setAuto(!autoOn());
  readWord = -1;
  if (!autoOn()) hush();
  paint();
}
function readAloud() {   // tự đọc mỗi khi từ trên màn hình đổi. Trình duyệt chặn tiếng trước lần chạm đầu tiên thì chờ lần chạm đó
  if (document.hidden) return;
  const ctx = context(), quiz = asking(ctx) ? state.quiz : null, listen = quiz?.kind === "listen", word = quiz ? quiz.word : shown(ctx);
  if (!autoOn() && !listen) return;
  if (hiding(quiz) && !listen) { readWord = -1; return; }   // đọc lên là lộ đáp án
  const key = listen ? word + "@" + quiz.at : word;
  if (key === readWord) return;
  readWord = key;
  speak(wordAt(word)[0], { failed: why => {
    if (listen && why !== "not-allowed" && why !== "interrupted" && why !== "canceled" && state.quiz?.kind === "listen") { noVoice(); delete state.quiz.kind; paint(); return; }   // máy không đọc được: hỏi kiểu thường
    if (why === "not-allowed") addEventListener("click", () => { readWord = -1; readAloud(); }, { once: true });
  } });
}

function readState() {
  const start = structuredClone(widget.initialState);
  try { return { ...start, ...JSON.parse(localStorage.getItem(SAVE_KEY)) }; } catch { return start; }
}
function saveState(state) {
  if (!moving) store.set(SAVE_KEY, JSON.stringify(state));
}
let state = readState();
const context = () => ({ state, family: FAMILY, width: WIDTH, height: HEIGHT, now: Date.now(), locale: navigator.language, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, process: "app", isPreview: false });

async function run(step, args) {
  const ctx = context();
  const done = step(ctx, args);
  paint();   // hiện kết quả ngay, không đợi máy chủ
  await done;
  saveState(ctx.state);
  paint();
}
const tap = (name, args) => run(widget.actions[name], args);

function paint() {
  if (!ready) return;
  readAloud();
  showToday();
  if (typing()) return;   // đang gõ thì chưa vẽ lại, kẻo bàn phím đóng mất
  const tree = widget.render(context()), look = JSON.stringify([tree, darkMode.matches]);
  if (look === drawn) return;
  drawn = look;
  const focus = [...stage.querySelectorAll("button")].indexOf(document.activeElement);
  const root = draw({ ...tree, props: { ...tree.props, padding: tree.props.padding + EDGE } }, "VStack", tap);
  root.style.height = "100%";
  stage.replaceChildren(root);
  fitTexts(stage);
  if (focus >= 0) stage.querySelectorAll("button")[focus]?.focus();
  focusInput();
}
function place() {   // cùng một bố cục với widget, phóng cho vừa màn hình
  const top = document.querySelector("header").offsetHeight, room = innerHeight - top, scale = Math.min(innerWidth / WIDTH, room / HEIGHT);
  Object.assign(stage.style, { width: WIDTH + "px", height: HEIGHT + "px", left: (innerWidth - WIDTH * scale) / 2 + "px", top: top + (room - HEIGHT * scale) / 2 + "px", transform: `scale(${scale})` });
}

addEventListener("resize", place);
addEventListener("storage", e => { if (e.key === SAVE_KEY || e.key === AUTO_KEY) { state = readState(); paint(); } });
darkMode.addEventListener("change", paint);
setInterval(paint, 1000);
const pull = ctx => sync(ctx, true);   // gửi việc còn chờ, hoặc nhận bản mới
document.addEventListener("visibilitychange", () => { if (!document.hidden) run(pull); });
addEventListener("online", async () => { await loadWords(); run(pull); });
setInterval(() => { if (SYNC && !document.hidden) run(pull); }, 15000);

async function flush() {   // gửi hết trước khi đăng xuất. false: còn việc chưa gửi được
  await run(pull);
  return !state.ops.length;
}

async function start(ctx) {
  await widget.load(ctx);
  const s = ctx.state;
  if (s.ops.length) await sync(ctx, true);   // việc còn chờ từ lần trước
  if (!SYNC || s.v || !START_KNOWN) return;
  s.seen = Math.min(WORK, START_KNOWN); s.core = 0; s.batch = []; s.hits = {}; s.review = null; s.early = [];
  fillBatch(s);
  act(s, { pet: s.pet, at: ctx.now });
  await sync(ctx, true);
}
place();
loadWords().then(() => { ready = true; run(start); });
openAccount();
navigator.serviceWorker?.register("sw.js").catch(e => console.log("offline", e));
