// Tiện ích chạy trong app Scriptable, cho từng tài khoản. loader.js tải tệp này cùng widget-vocab/widget.js, nên luật chơi và từ vựng dùng chung.
// Trên màn hình chính: hiện thú cưng và từ đang học. Chạm vào: mở Scriptable và hỏi từ liên tiếp.
const { KEY, SITE, files, at, rules } = kit;
const SERVER = "https://vocab-pet-sync.mrghost889.workers.dev";
const PACE = 15;   // phút. iOS tự quyết lúc vẽ lại, thường từ 15 phút trở lên
let status = 0;    // mã trả lời gần nhất của máy chủ, 0 là không có mạng

async function send(url, { method = "GET", headers, body } = {}) {
  const request = new Request(url);
  Object.assign(request, { method, headers, timeoutInterval: 8 });
  if (body) request.body = body;
  status = 0;
  const text = await request.loadString();
  status = request.response.statusCode;
  return { ok: status >= 200 && status < 300, status, json: async () => JSON.parse(text) };
}
// widget.js chạy trong một hàm riêng, với fetch của Scriptable. sleep không bao giờ xong, vì Request đã tự có hạn chờ
const world = { SYNC_URL: SERVER + "/me", SYNC_HEADERS: { Authorization: "Bearer " + KEY } };
const game = eval("((globalThis, fetch, sleep, widget) => {" + rules + "\nreturn { widget, WORDS, PETS, FULL_FOOD, HITS, GRID, food, parts, moodOf, kilos, buildOf, shapeOf, petOf, known, shown, fresh, ask, sync, newDevice }; })")(world, send, () => new Promise(() => {}));
const { WORDS } = game;

// ---- Tiến độ: v luôn bắt đầu từ 0 để nhận bản của máy chủ, việc chưa gửi được thì giữ trong ops ----
const FILE = at("state-" + KEY.split(".")[0] + ".json");
const state = { ...JSON.parse(JSON.stringify(game.widget.initialState)), ...(files.fileExists(FILE) ? JSON.parse(files.readString(FILE)) : {}), v: 0, every: PACE, quiz: null, say: "" };
state.device = state.device || game.newDevice();
const context = () => ({ state, family: "medium", now: Date.now() });
const save = () => files.writeString(FILE, JSON.stringify(state));
await game.sync(context(), false);
if (state.ops.length) await game.sync(context(), true);
if (!state.at) state.at = Date.now();
save();
const expired = status === 401;
const EXPIRED = "Mã tiện ích đã hết hiệu lực. Mở app Thú cưng từ vựng, vào tài khoản và chép mã mới.";

// ---- Vẽ ----
const pair = (light, dark, alpha = 1) => Color.dynamic(new Color(light, alpha), new Color(dark, alpha));
const GROUND = pair("#FFC79B", "#3C1E01"), INK = pair("#321800", "#FEEFE3"), GRAY = pair("#321800", "#FEEFE3", 0.75), ACCENT = pair("#6B3900", "#FFB578"), FAINT = pair("#321800", "#FEEFE3", 0.2);
function petImage(ctx) {   // ô 10 điểm cho nét pixel không hở, rồi thu lại khi đặt vào
  const cell = 10;
  const pet = game.petOf(ctx), hungry = game.parts(ctx) <= 1, G = pet.colors[pet.lid], dark = "#1E1A26";
  const colors = { ...pet.colors, K: "#2B2430", E: hungry ? G : dark, F: dark, B: hungry ? dark : "#FFFFFF", T: game.parts(ctx) === 0 ? "#3FA7F5" : G };
  const cells = game.shapeOf(pet, game.buildOf(ctx).wide), rows = cells.length / game.GRID, draw = new DrawContext();
  draw.size = new Size(game.GRID * cell, rows * cell);
  draw.opaque = false;
  for (let i = 0; i < cells.length; i++) {
    if (!colors[cells[i]]) continue;
    draw.setFillColor(new Color(colors[cells[i]]));
    draw.fillRect(new Rect((i % game.GRID) * cell, Math.floor(i / game.GRID) * cell, cell, cell));
  }
  return draw.getImage();
}
function write(to, text, font, color = INK, lines = 1) {
  const node = to.addText(text);
  node.font = font; node.textColor = color; node.lineLimit = lines; node.minimumScaleFactor = 0.6;
  return node;
}
const column = (to, spacing = 2) => { const s = to.addStack(); s.layoutVertically(); s.spacing = spacing; return s; };
const row = (to, spacing = 4) => { const s = to.addStack(); s.layoutHorizontally(); s.centerAlignContent(); s.spacing = spacing; return s; };
function drawPet(to, ctx, cell) {
  const image = to.addImage(petImage(ctx));
  image.imageSize = new Size(game.GRID * cell, 23 * cell);
}
function meal(to, ctx, size) {
  const dots = row(to, 3);
  for (let i = 0; i < game.FULL_FOOD; i++) {
    const dot = dots.addStack();
    dot.size = new Size(size, size); dot.cornerRadius = size / 2;
    dot.backgroundColor = i < game.parts(ctx) ? ACCENT : FAINT;
  }
}
const bold = Font.boldRoundedSystemFont.bind(Font), semibold = Font.semiboldRoundedSystemFont.bind(Font), regular = Font.regularRoundedSystemFont.bind(Font);

function build(family) {
  const ctx = context(), [en, ipa, vi] = WORDS[game.shown(ctx)], w = new ListWidget(), lock = family.startsWith("accessory");
  const again = URLScheme.forRunningScript();
  w.url = again + (again.includes("?") ? "&" : "?") + "go=quiz";
  w.refreshAfterDate = new Date((Math.floor(ctx.now / (PACE * 60000)) + 1) * PACE * 60000);
  if (lock) {
    if (family === "accessoryInline") w.addText(expired ? "Cần mã mới" : en + ": " + vi);
    else if (family === "accessoryCircular") { w.addAccessoryWidgetBackground = true; write(w, game.parts(ctx) + "/" + game.FULL_FOOD, bold(18)).centerAlignText(); write(w, "no", regular(11)).centerAlignText(); }
    else { write(w, en, bold(17)); write(w, "/" + ipa + "/", regular(13)); write(w, vi, semibold(15)); }
    return w;
  }
  w.backgroundColor = GROUND;
  w.setPadding(14, 16, 14, 16);
  if (expired) { write(w, EXPIRED, semibold(13), INK, 7); return w; }

  const mood = game.moodOf(ctx) + " · " + game.kilos(ctx), count = "Đã thuộc " + game.known(state) + "/" + WORDS.length;
  if (family === "small") {
    const top = row(w, 8);
    drawPet(top, ctx, 2.3);
    const side = column(top, 6);
    meal(side, ctx, 8);
    write(side, game.moodOf(ctx), semibold(12));
    w.addSpacer();
    write(w, en, bold(20), ACCENT);
    write(w, "/" + ipa + "/", regular(12), GRAY);
    write(w, vi, semibold(15));
    return w;
  }
  const body = row(w, 14), left = column(body, 6);
  drawPet(left, ctx, family === "medium" ? 3.4 : 4.4);
  meal(left, ctx, 10);
  const words = column(body, 3);
  write(words, en, bold(family === "medium" ? 24 : 28), ACCENT);
  write(words, "/" + ipa + "/", regular(14), GRAY);
  write(words, vi, semibold(17), INK, 2);
  words.addSpacer(6);
  write(words, mood, regular(13), GRAY);
  write(words, count, regular(13), GRAY);
  body.addSpacer();
  if (family === "medium") return w;
  w.addSpacer(14);
  write(w, "Đang học", semibold(15));
  w.addSpacer(6);
  for (const i of state.batch) {
    const line = row(w, 8);
    write(line, WORDS[i][0], semibold(15));
    line.addSpacer();
    write(line, WORDS[i][2], regular(15), GRAY);
    write(line, (state.hits[i] || 0) + "/" + game.HITS, regular(13), GRAY);
    w.addSpacer(5);
  }
  w.addSpacer();
  return w;
}

// ---- Khi mở trong Scriptable ----
async function tell(title, message, actions, cancel) {
  const alert = new Alert();
  alert.title = title; alert.message = message;
  for (const a of actions) alert.addAction(a);
  alert.addCancelAction(cancel);
  return alert.presentAlert();
}
const summary = () => `${game.moodOf(context())} · ${game.kilos(context())} · ${game.known(state)}/${WORDS.length} từ`;
async function quiz() {
  const { answer } = game.widget.actions;
  let note = summary();
  state.say = "";
  game.ask(context());
  for (;;) {
    const { word, picks } = state.quiz, pick = await tell(WORDS[word][0], `/${WORDS[word][1]}/\n\n${note}`, picks.map(i => WORDS[i][2]), "Dừng");
    if (pick < 0) break;
    const right = picks[pick] === word;
    await answer(context(), { pick: picks[pick] });
    const offline = state.ops.length ? "\nChưa gửi được, sẽ gửi khi có mạng." : "";
    if (right) note = summary() + offline;
    else {
      note = `Chưa đúng. ${WORDS[word][0]} là "${WORDS[word][2]}".${offline}`;
      game.ask(context());
    }
    save();
  }
  state.quiz = null; state.say = "";
  save();
}

if (config.runsInWidget) Script.setWidget(build(config.widgetFamily || "medium"));
else if (expired) await tell("Cần mã mới", EXPIRED, [], "Đóng");
else if (args.queryParameters.go === "quiz") { await quiz(); Script.setWidget(build("medium")); }
else {
  const pick = await tell("Thú cưng từ vựng", `${summary()}\n\nĐể đặt tiện ích: giữ màn hình chính, thêm tiện ích Scriptable, rồi giữ tiện ích, chọn Sửa tiện ích và chọn script này.`, ["Cho ăn", "Xem thử tiện ích"], "Đóng");
  if (pick === 0) await quiz();
  if (pick === 1) await build("medium").presentMedium();
}
