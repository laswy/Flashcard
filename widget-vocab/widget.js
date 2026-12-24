// ---- Kho từ ----
// words.txt có 10.000 dòng: từ|phiên âm|nghĩa|nhóm. Tiến độ lưu theo số thứ tự dòng, nên chỉ sửa tại chỗ, không đổi thứ tự hay xóa dòng.
// 1000 dòng đầu là từ công việc, phần sau là từ thông dụng, từ hay gặp đứng trước.
// Tệp này vượt cỡ cho phép của widget.js, nên widget tải về và giữ sẵn một phần. Bản web giữ cả kho trong BOOK.
const TOTAL = 10000, WORK = 1000, MIX = 4;   // cứ 4 từ mới thì 3 từ thông dụng, 1 từ công việc
const LIST = "https://laswy.github.io/Flashcard/widget-vocab/words.txt";
const AHEAD_WORDS = 800, OLD_WORDS = 300, KEEP = 7 * 24 * 3600000;   // số từ sắp học và từ sắp đến ngày ôn giữ sẵn. Mỗi tuần tải lại một lần
// vài từ đầu, đủ cho lần mở đầu tiên khi chưa có mạng
const FIRST = {
  0: "Connect|kəˈnekt|Kết nối|P",
  2: "Scope|skoʊp|Phạm vi|O",
  5: "Helmet|ˈhelmət|Mũ bảo hiểm|S",
  7: "Taper|ˈteɪpər|Độ côn|M",
  1000: "Be|biː|là, thì, ở|v",
  1001: "Have|hæv|có|v",
  1002: "Can|kæn|có thể|v",
  1003: "Do|duː|làm|v",
  1004: "Just|dʒʌst|chỉ, vừa mới|d",
  1005: "Like|laɪk|thích|v",
  1006: "There|ðer|ở đó|d",
  1007: "Up|ʌp|lên|d",
  1008: "Out|aʊt|ra ngoài|d",
  1009: "Will|wɪl|sẽ|v",
  1010: "Get|ɡet|lấy, nhận được|v",
  1011: "Know|noʊ|biết|v",
  1012: "Now|naʊ|bây giờ|d",
  1013: "Time|taɪm|thời gian|n",
  1014: "Go|ɡoʊ|đi|v",
  1015: "Here|hɪr|ở đây|d",
};
let book = null;
const vocab = () => globalThis.BOOK || (book ??= Object.fromEntries(Object.entries({ ...FIRST, ...(typeof storage === "undefined" ? null : storage.get("words", null)) }).map(([i, line]) => [i, line.split("|")])));
const has = i => !!vocab()[i];
const wordAt = i => vocab()[i] || vocab()[WORK];
const coreOf = s => s.core ?? Math.max(0, ...s.batch.map(i => i - WORK + 1));   // bản lưu cũ chưa có core: suy ra từ các từ đang học
const introduced = (s, i) => (i < WORK ? i < s.seen : i - WORK < coreOf(s));   // đã được đưa ra theo thứ tự
const learnedIds = s => [...Array(s.seen).keys(), ...Array.from({ length: coreOf(s) }, (_, i) => WORK + i), ...(s.early ?? [])].filter(i => !s.batch.includes(i));
function nextWord(s) {   // seen: số từ công việc đã đưa ra, core: số từ thông dụng đã đưa ra. Hết kho thì trả về -1
  for (;;) {
    const more = s.core < TOTAL - WORK, work = s.seen < WORK && (!more || (s.seen + s.core) % MIX === MIX - 1);
    const i = work ? s.seen++ : more ? WORK + s.core++ : -1;
    if (i < 0 || !s.early?.includes(i)) return i;
    s.early = s.early.filter(x => x !== i);   // người học đã tự chọn hoặc bỏ qua từ này trước khi tới lượt
  }
}
function nextWords(s, count) {
  const at = { seen: s.seen, core: coreOf(s), early: s.early }, out = [];
  for (let i; out.length < count && (i = nextWord(at)) >= 0;) out.push(i);
  return out;
}
async function stock(ctx) {   // widget: tải lại phần từ giữ sẵn khi sắp thiếu. Mất mạng thì học tiếp phần đang có
  if (globalThis.BOOK) return;
  const s = ctx.state;
  book = null;
  if ([...s.batch, ...nextWords(s, 20), ...dueIds(s, ctx.now).slice(0, 20)].every(has) && ctx.now - storage.get("wordsAt", 0) < KEEP) return;
  try {
    const r = await Promise.race([fetch(LIST), sleep(8000).then(() => null)]);
    if (!r?.ok) return;
    const lines = (await r.text()).trim().split("\n");
    if (lines.length < TOTAL) return;
    const ids = [...s.batch, ...(s.quiz?.picks ?? []), s.show, ...nextWords(s, AHEAD_WORDS), ...dueIds(s, Infinity).slice(0, OLD_WORDS)];
    storage.set("words", Object.fromEntries(ids.map(i => [i, lines[i]])));
    storage.set("wordsAt", ctx.now);
    book = null;
  } catch (e) { console.log("words", e); }
}
const PACES = [1 / 6, 0.5, 1, 5, 15, 30, 60];   // phút: 10 giây, 30 giây, 1 phút...
const BURST = 30, BURST_TALL = 20;      // iOS chỉ nhận số hình có hạn, nên nhịp dưới 5 phút chạy một đợt từng này từ sau mỗi lần chạm
const SLOW = 30;                        // hết đợt nhanh thì đổi mỗi 30 phút
const AHEAD = 120;                      // phút xếp sẵn cho 2 lần refreshMinutes
const FULL_FOOD = 5, BITE = 30 * 60000, GAIN = 0.25; // 5 phần ăn, mỗi phần no 30 phút; mỗi từ đúng được 1/4 phần
const KG = { min: 2, max: 20, word: 0.05, hungryHour: 0.1 };   // mỗi từ đúng +0,05 kg; đói hẳn thì mỗi giờ giảm gấp đôi
const BUILDS = [{ under: 4, name: "Gầy", wide: -1 }, { under: 8, name: "Vừa", wide: 0 }, { under: 14, name: "Mập", wide: 1 }, { under: Infinity, name: "Béo ú", wide: 2 }];
const LEARNING = 6, HITS = 2;           // học 6 từ một lúc, đúng 2 lần thì thuộc
const ASKING = 10 * 60000, SAYING = 60000;
const SPRITES = {   // 23 hàng x 20 cột. E F B: mắt, T: chỗ rơi nước mắt
  cat: ".......KKKKKK......./.....KKYYYHYYKK...../....KYYYYYHYYYYK..../...KYYYYYYHYYYYYK.../...KYYYYYYHYYYYYK.../..KOOOOOOOOOOOOOOK../.KOOOOOOOOOOOOOOOOK./..KKKKKKKKKKKKKKKK../..KGGGGGGGGGGGGGGK../..KGGGGGGGGGGGGGGK../..KGGEEGGGGGGEEGGK../..KGGFBGGGGGGFBGGK../..KGPTGGWNNWGGGPGK../..KGGGGWWKKWWGGGGK../...KGGGWWWWWWGGGK.../....KKGGGGGGGGKK..../...KSGGGWWWWGGGSK.KK/..KSGGGWWWWWWGGGSKGK/..KGGGGWWWWWWGGGGKGK/..KGGGGWWWWWWGGGGGK./...KGGGGWWWWGGGGKK../....KKWWKKKKWWKK..../......KK....KK......",
  owl: "..................../...KK..........KK.../...KGK........KGK.../...KGGKKKKKKKKGGK.../...KGGGGGGGGGGGGK.../..KGGGGGGGGGGGGGGK../..KGWWWWGGGGWWWWGK../..KWWWWWWGGWWWWWWK../..KWWEEWWGGWWEEWWK../..KWWFBWWNNWWFBWWK../..KWWTWWWNNWWWWWWK../..KGWWWWGNNGWWWWGK../..KGGGGGGGGGGGGGGK../.KSGGGYYYYYYYYGGGSK./.KSGGYYSYYYYSYYGGSK./KSSGGYYYYSSYYYYGGSSK/KSSGGYYSYYYYSYYGGSSK/KSSGGYYYYSSYYYYGGSSK/.KSGGYYSYYYYSYYGGSK./.KSGGGYYYYYYYYGGGSK./..KKGGGGGGGGGGGGKK../....KKKKKKKKKKKK..../.....NNN....NNN.....",
  dog: "..................../.....KKKKKKKKKK...../...KKGGGGGGGGGGKK.../..KSKGGGGGGGGGGKSK../.KSSKGGGGGGGGGGKSSK./.KSSSGGGGWWGGGGSSSK./.KSSSGGGGWWGGGGSSSK./.KSSSGGGGWWGGGGSSSK./.KSSSGGGGWWGGGGSSSK./.KSSSGGGGWWGGGGSSSK./.KSSKGEEGWWGEEGKSSK./.KSSKGFBGWWGFBGKSSK./.KSSKGTWWNNWWGGKSSK./..KKKGWWWKKWWWGKKK../....KGGWWWWWWGGK..../.....KKGGGGGGKK...../...KSGGGWWWWGGGSK.KK/..KSGGGWWWWWWGGGSKGK/..KGGGGWWWWWWGGGGKGK/..KGGGGWWWWWWGGGGGK./...KGGGGWWWWGGGGKK../....KKWWKKKKWWKK..../......KK....KK......",
  rabbit: "....KKK......KKK..../...KGPGK....KGPGK.../...KGPGK....KGPGK.../...KGPGK....KGPGK.../...KGPGK....KGPGK.../...KGPGGKKKKGGPGK.../...KGGGGGGGGGGGGK.../..KGGGGGGGGGGGGGGK../..KGGGGGGGGGGGGGGK../..KGGGGGGGGGGGGGGK../..KGGEEGGGGGGEEGGK../..KGGFBGGGGGGFBGGK../..KGPTGGGNNGGGGPGK../..KGGGGGSKKSGGGGGK../...KGGGGGGGGGGGGK.../....KKGGGGGGGGKK..../...KSGGGYYYYGGGSK.../..KSGGGYYYYYYGGGSK../..KGGGGYYYYYYGGGGKK./..KGGGGYYYYYYGGGGKGK/...KGGGGYYYYGGGGKKK./....KKGGKKKKGGKK..../......KK....KK......",
};
const PETS = [
  { name: "Mèo", art: "cat", body: 16, lid: "G", colors: { G: "#8FA3BF", S: "#7388A6", W: "#F7F4EC", P: "#F2A0A8", N: "#E8798A", Y: "#FFC93C", H: "#FFE79A", O: "#F29F05" } },
  { name: "Cú", art: "owl", body: 12, lid: "W", colors: { G: "#E8772E", S: "#B9531A", W: "#FFF6E6", Y: "#FFD9A0", N: "#F2B705" } },
  { name: "Cún", art: "dog", body: 16, lid: "G", colors: { G: "#D9A066", S: "#8A5A34", W: "#FFF3E0", N: "#3A2A2A" } },
  { name: "Thỏ", art: "rabbit", body: 16, lid: "G", colors: { G: "#F4EFF2", S: "#D9CDD6", Y: "#FFFFFF", P: "#F5A9B8", N: "#E8798A" } },
];
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, design: "rounded", lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity" };
const INK = P("#321800", "#FEEFE3");
const { t, second, main, quiet, box, accent, root } = system({ ground: P("#FFC79B", "#3C1E01"), well: P("#FFB06E", "#512A01"), ink: INK, gray: P("#321800BF", "#FEEFE3B8"), accent: P("#6B3900", "#FFB578") });

// ---- Thú cưng ----
const petOf = ctx => PETS[ctx.state.pet % PETS.length];
const food = ctx => Math.max(0, Math.min(FULL_FOOD, ctx.state.food - (ctx.now - (ctx.state.at || ctx.now)) / BITE));
const parts = ctx => Math.ceil(food(ctx) - 0.001);
const MOODS = ["Đói quá!", "Đang đói", "Hơi đói", "Vui vẻ", "Vui vẻ", "No bụng"];
const fresh = ctx => !!ctx.state.say && ctx.now - ctx.state.sayAt < SAYING;
const moodOf = ctx => (fresh(ctx) ? ctx.state.say : MOODS[parts(ctx)]);
function hungryHours(from, to) {   // chỉ tính 7 giờ đến 22 giờ: ban đêm thú cưng ngủ, không sụt cân
  let ms = 0;
  const d = new Date(from), day = n => h => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, h).getTime();
  for (let n = 0; n < 15 && day(n)(7) < to; n++) ms += Math.max(0, Math.min(to, day(n)(22)) - Math.max(from, day(n)(7)));
  return ms / 3600000;
}
const weight = ctx => { const s = ctx.state, fed = s.at || ctx.now; return Math.max(KG.min, s.kg - KG.hungryHour * hungryHours(fed + s.food * BITE, ctx.now)); };
const kilos = ctx => weight(ctx).toFixed(1).replace(".", ",") + " kg";
const buildOf = ctx => BUILDS.find(b => weight(ctx) < b.under);
const GRID = 24;   // 20 cột và chỗ cho bụng to thêm 2 cột mỗi bên
function shapeOf(pet, wide) {   // nới hoặc bóp phần thân ở giữa, giữ nguyên đầu
  const rows = SPRITES[pet.art].split("/").map((row, y) => {
    if (y >= pet.body) row = wide < 0 ? row.slice(0, 9) + row.slice(11) : row.slice(0, 9) + row[9].repeat(1 + wide) + row[10].repeat(1 + wide) + row.slice(11);
    const side = ".".repeat((GRID - row.length) / 2);
    return side + row + side;
  });
  const neck = pet.body - 1, first = rows[pet.body], from = first.indexOf("K"), to = first.lastIndexOf("KG") < from ? first.lastIndexOf("K") : first.lastIndexOf("SK") + 1;
  if (wide > 0) rows[neck] = [...rows[neck]].map((c, x) => (c === "." && x > from && x < to ? "K" : c)).join("");   // viền vai
  return rows.join("");
}
function drawPet(ctx, cell) {
  const pet = petOf(ctx), n = parts(ctx), joy = fresh(ctx) && ctx.state.right, G = pet.colors[pet.lid], dark = "#1E1A26";
  const eyes = joy ? { E: dark, F: G, B: G } : n <= 1 ? { E: G, F: dark, B: dark } : { E: dark, F: dark, B: "#FFFFFF" };
  const colors = { ...pet.colors, K: "#2B2430", ...eyes, T: n === 0 && !joy ? "#3FA7F5" : G };
  return Dots({ data: shapeOf(pet, buildOf(ctx).wide).split("").map(c => colors[c] ?? null), columns: GRID, gap: 0, shape: "square", width: GRID * cell, height: 23 * cell, label: pet.name + ", " + moodOf(ctx) + ", " + kilos(ctx) });
}
const meal = (ctx, size) => HStack({ spacing: 3 }, Array.from({ length: FULL_FOOD }, (_, i) => {   // chấm đang đầy dần lớn lên từ giữa
  const part = Math.max(0, Math.min(1, food(ctx) - i)), quarter = Math.ceil(part * 4 - 0.004) / 4;
  return ZStack({ width: size, height: size, label: i ? undefined : "No " + parts(ctx) + " trên " + FULL_FOOD }, Circle({ width: size, height: size, fill: { color: INK, opacity: 0.18 } }), quarter ? Circle({ width: size * (0.4 + 0.6 * quarter), height: size * (0.4 + 0.6 * quarter), fill: accent }) : null);
}));

// ---- Từ đang học ----
const slot = (now, every) => Math.floor(now / (every * 60000));
const known = s => s.seen + coreOf(s) + (s.early?.length ?? 0) - s.batch.length;
const secs = s => Math.round(s.every * 60), fast = s => secs(s) < 300, burst = ctx => globalThis.NO_BURST_LIMIT ? Infinity : (ctx.family === "extraLarge" ? BURST_TALL : BURST);
const SPEAK = "https://laswy.github.io/Flashcard/say.html#";   // widget iOS không phát được tiếng, nên nút nghe mở trang này. Bản web đọc ngay tại chỗ
const quick = ctx => fast(ctx.state) && ctx.now < ctx.state.quickAt + burst(ctx) * secs(ctx.state) * 1000;
const turn = ctx => { const s = ctx.state; return fast(s) ? slot(ctx.now, SLOW) + Math.max(0, Math.min(burst(ctx), Math.floor((ctx.now - s.quickAt) / (secs(s) * 1000)))) : slot(ctx.now, s.every); };
const shown = ctx => { const s = ctx.state; const list = s.batch.filter(has), all = list.length ? list : Object.keys(vocab()).map(Number); return fresh(ctx) ? s.show : all[turn(ctx) % all.length]; };
const paceName = s => (secs(s) < 60 ? secs(s) + " giây" : s.every + " phút");
const asking = ctx => !!ctx.state.quiz && ctx.now - ctx.state.quiz.at < ASKING;
const any = list => list[Math.floor(Math.random() * list.length)];
function fillBatch(s) {
  s.core = coreOf(s);
  for (let i; s.batch.length < LEARNING && (i = nextWord(s)) >= 0;) s.batch.push(i);
}

// ---- Lịch ôn và mục tiêu ngày ----
const STEPS = [1, 3, 7, 16, 35];   // thuộc rồi thì ôn lại sau từng này ngày. Qua hết các bước thì thôi hỏi
const MOST_REVIEW = 2500, CATCH_UP = 20;   // giữ bản lưu dưới giới hạn 64 KB. Từ thuộc trước khi có lịch: ôn dần mỗi ngày 20 từ
// review: { từ: ngày ôn * 10 + bước }, miss: { từ: số lần sai }, early: từ học hoặc bỏ qua trước khi tới lượt
// days: { ngày: số từ đã xong }, goal: mục tiêu mỗi ngày, streak: chuỗi ngày đạt mục tiêu, tính đến ngày day
const EXTRA = () => ({ review: null, miss: {}, early: [], days: {}, goal: 10, streak: { n: 0, day: 0 } });
const dayOf = ms => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / 86400000);   // số thứ tự của ngày theo giờ trên máy
const dueDay = mark => Math.floor(mark / 10);
function dueIds(s, now) {   // từ đã đến ngày ôn, quá hạn lâu nhất đứng trước
  const today = now === Infinity ? Infinity : dayOf(now);
  return Object.entries(s.review ?? {}).filter(([i, mark]) => dueDay(mark) <= today && !s.batch.includes(+i)).sort((a, b) => a[1] - b[1]).map(([i]) => +i);
}
function upgrade(s, now) {   // bản lưu cũ chưa có lịch ôn
  for (const [k, v] of Object.entries(EXTRA())) s[k] ??= v;
  s.early = s.early.filter(i => !introduced(s, i));
  if (!s.review) s.review = Object.fromEntries(learnedIds(s).slice(-MOST_REVIEW).map((i, n) => [i, (dayOf(now) + Math.floor(n / CATCH_UP)) * 10]));
}
function plan(s, word, step, day) {
  if (step >= STEPS.length) { delete s.review[word]; return; }
  s.review[word] = (day + STEPS[step]) * 10 + step;
  const all = Object.keys(s.review);
  if (all.length > MOST_REVIEW) delete s.review[all.reduce((a, b) => (s.review[b] > s.review[a] ? b : a))];
}
function reach(s, day) {   // vừa đạt mục tiêu của ngày này thì nối chuỗi
  if ((s.days[day] || 0) < s.goal || s.streak.day >= day) return;
  s.streak = { n: s.streak.day === day - 1 ? s.streak.n + 1 : 1, day };
}
function count(s, day) {   // xong một từ: thuộc từ mới, hoặc ôn đúng một từ đến hạn
  s.days = Object.fromEntries(Object.entries({ ...s.days, [day]: (s.days[day] || 0) + 1 }).filter(([d]) => d > day - 30));
  reach(s, day);
}
const streakOf = (s, now) => (s.streak && s.streak.day >= dayOf(now) - 1 ? s.streak.n : 0);

const senses = i => wordAt(i)[2].toLowerCase().replace(/\(.*?\)/g, "").split(",").map(x => x.trim());
const alike = (a, b) => a === b || senses(a).some(x => senses(b).includes(x));   // trùng nghĩa thì không cùng làm đáp án
function ask(ctx) {
  const s = ctx.state, now = s.quiz ? s.quiz.word : shown(ctx), due = dueIds(s, ctx.now).filter(i => i !== now && has(i));
  const ready = s.batch.filter(has), fromBatch = ready.filter(i => i !== now);
  const review = due.length > 0 && (!fromBatch.length || Math.random() < 0.6);   // có từ đến ngày ôn thì hỏi nhiều hơn từ mới
  const word = any(review ? due.slice(0, 10) : fromBatch.length ? fromBatch : ready.length ? ready : [shown(ctx)]);
  const picks = [word], all = Object.keys(vocab()).map(Number), same = all.filter(i => vocab()[i][3] === vocab()[word][3]);
  for (const list of [same, all]) for (let n = 0; picks.length < 4 && n < 200; n++) { const i = any(list); if (!picks.some(p => alike(p, i))) picks.push(i); }
  const at = Math.floor(Math.random() * 4); [picks[0], picks[at]] = [picks[at], picks[0]];
  s.quiz = { word, picks, at: ctx.now, kind: globalThis.kindFor?.(s, word) };   // widget chỉ có kiểu chọn nghĩa, bản web có thêm kiểu khác
}

// ---- Đồng bộ với bản web ----
// Địa chỉ ô lưu trên máy chủ (sync-server), để trống thì chỉ lưu tại chỗ. Bản web tự đặt SYNC_URL, và SYNC_HEADERS khi có tài khoản. Không ghi địa chỉ thật vào kho mã công khai.
const SYNC = globalThis.SYNC_URL || "";
const SHARED = ["pet", "food", "kg", "at", "batch", "seen", "core", "hits", "last", ...Object.keys(EXTRA())];   // phần chung, còn câu hỏi và nhịp đổi từ là của riêng từng nơi
const MOST_OPS = 400, WAIT = 4000;
function choose(s, word, learning) {   // tự chọn một từ để học (hoặc học lại), hoặc báo là đã biết
  if (!introduced(s, word) && !s.early.includes(word)) s.early = [...s.early, word];
  s.batch = s.batch.filter(i => i !== word);
  delete s.review[word]; delete s.hits[word];
  if (learning) s.batch.push(word); else { delete s.miss[word]; fillBatch(s); }
}
function apply(s, op) {   // một việc đã làm: trả lời một từ, đổi thú cưng, chọn từ, đổi mục tiêu. Trả về true nếu vừa thuộc thêm từ
  if (op.pet !== undefined) { s.pet = op.pet; return false; }
  s.core = coreOf(s);
  upgrade(s, op.at);
  const day = dayOf(op.at);
  if (op.goal) { s.goal = op.goal; reach(s, day); return false; }
  if (op.learn !== undefined) { choose(s, op.learn, true); return false; }
  if (op.skip !== undefined) { choose(s, op.skip, false); return false; }
  const at = Math.max(op.at, s.at || 0), then = { state: s, now: at }, word = op.word;
  if (!op.right) {   // từ sai phải học lại từ đầu
    s.hits[word] = 0; s.miss[word] = (s.miss[word] || 0) + 1; delete s.review[word];
    if (!s.batch.includes(word)) s.batch.push(word);
    return false;
  }
  s.kg = Math.min(KG.max, weight(then) + KG.word);
  s.food = Math.min(FULL_FOOD, food(then) + GAIN); s.at = at;
  if (!s.batch.includes(word)) {
    const mark = s.review[word];
    if (mark === undefined || dueDay(mark) > day) return false;   // chưa đến ngày ôn
    plan(s, word, mark % 10 + 1, day);
    if (s.miss[word] && !--s.miss[word]) delete s.miss[word];
    count(s, day);
    return false;
  }
  s.hits[word] = (s.hits[word] || 0) + 1;
  if (s.hits[word] < HITS) return false;
  s.batch = s.batch.filter(i => i !== word); delete s.hits[word]; fillBatch(s);
  plan(s, word, 0, day); count(s, day);
  return true;
}
const newDevice = () => "d" + Math.random().toString(36).slice(2, 10);
function act(s, op) {   // làm ngay tại chỗ, và ghi lại để gửi
  if (SYNC) { s.device ||= newDevice(); op.n = ++s.n; s.ops.push(op); s.ops = s.ops.slice(-MOST_OPS); s.last = { ...s.last, [s.device]: op.n }; }
  return apply(s, op);
}
function adopt(s, got) {   // nhận bản mới hơn từ máy chủ, rồi làm lại những việc mà bản đó chưa có
  if (!got || !(got.v > s.v) || !Array.isArray(got.state?.batch)) return;
  const core = got.state.core ?? Math.max(coreOf(got.state), s.v ? coreOf(s) : 0);   // bản cũ của app lưu mà bỏ mất core
  for (const k of SHARED) if (got.state[k] !== undefined) s[k] = got.state[k];
  s.core = core;
  for (const k of Object.keys(EXTRA())) if (got.state[k] === undefined) delete s[k];   // máy chủ chưa có lịch ôn: tính lại từ đầu, rồi làm lại các việc chờ gửi
  upgrade(s, Date.now());
  s.v = got.v;
  s.ops = s.ops.filter(op => op.n > (s.last[s.device] || 0));
  for (const op of s.ops) { apply(s, op); s.last[s.device] = op.n; }
}
const late = ctx => ctx.state.ops.length > 0 && ctx.now - ctx.state.ops[0].at > 10000;   // mạng chậm vài giây thì chưa cần báo
async function sync(ctx, send) {   // mất mạng thì thôi: việc chưa gửi nằm trong ops, lần sau gửi tiếp
  const s = ctx.state, end = Date.now() + WAIT;
  if (!SYNC) return;
  const call = async options => {
    const r = await Promise.race([fetch(SYNC, { ...options, headers: { ...options?.headers, ...globalThis.SYNC_HEADERS } }), sleep(Math.max(0, end - Date.now())).then(() => null)]);
    return r && (r.ok || r.status === 409) ? { ok: r.ok, ...(await r.json()) } : null;
  };
  try {
    if (!send || !s.ops.length) return adopt(s, await call());
    for (let i = 0; i < 3 && s.ops.length; i++) {
      const upTo = s.n, state = Object.fromEntries(SHARED.map(k => [k, s[k]]));
      const got = await call({ method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ base: s.v, state }) });
      if (!got || !got.v) return;
      if (got.ok) { s.v = Math.max(s.v, got.v); s.ops = s.ops.filter(op => op.n > upTo); continue; }
      adopt(s, got);
    }
  } catch (e) { console.log("sync", e); }
}

widget = {
  layout: 2,
  initialState: { every: 15, pet: 0, food: 2, kg: 5, at: 0, batch: [1000, 1001, 1002, 1003, 1004, 0], seen: 1, core: null, hits: {}, quiz: null, show: 0, say: "", sayAt: 0, right: false, quickAt: 0, device: "", v: 0, n: 0, ops: [], last: {}, ...EXTRA() },
  refreshMinutes: 30,
  leftOut: { small: ["pace", "swap"] },
  async load(ctx) {
    const s = ctx.state;
    s.device ||= newDevice();
    await sync(ctx, false);
    upgrade(s, ctx.now);
    await stock(ctx);
    if (!s.at) s.at = ctx.now;
  },
  actions: {
    async feed(ctx) { ctx.state.say = ""; ctx.state.quiz = null; await sync(ctx, true); await stock(ctx); ask(ctx); },
    async stop(ctx) { ctx.state.quiz = null; ctx.state.say = ""; ctx.state.quickAt = ctx.now; await sync(ctx, true); },
    async answer(ctx, args) {
      const s = ctx.state, quiz = s.quiz;
      if (!quiz) return;
      if (quiz.miss !== undefined) return ask(ctx);   // đã xem đáp án đúng
      const word = quiz.word, right = args.pick === word, full = parts(ctx) >= FULL_FOOD;
      s.show = word; s.sayAt = ctx.now; s.right = right;
      const learned = act(s, { word, right, at: ctx.now });
      if (right) {
        s.say = learned ? "Thuộc rồi!" : full ? "No căng!" : "Ngon quá!";
        ask(ctx);   // hỏi liên tiếp cho đến khi bấm dừng
      } else { s.say = "Chưa đúng"; quiz.miss = args.pick; quiz.at = ctx.now; }
      await sync(ctx, true);
      await stock(ctx);
    },
    pace(ctx) {   // đợt nhanh đã hết: chạm để chạy lại, đang chạy: sang nhịp kế tiếp
      const s = ctx.state;
      if (!fast(s) || quick(ctx)) s.every = PACES[(PACES.findIndex(p => Math.round(p * 60) === secs(s)) + 1) % PACES.length];
      s.quickAt = ctx.now; s.say = "";
    },
    async swap(ctx) { act(ctx.state, { pet: (ctx.state.pet + 1) % PETS.length, at: ctx.now }); await sync(ctx, true); },
  },
  timeline(ctx) {
    const s = ctx.state, every = fast(s) ? SLOW : s.every, ms = every * 60000, end = ctx.now + AHEAD * 60000, out = [];
    for (let at = (slot(ctx.now, every) + 1) * ms; at <= end + ms; at += ms) out.push(at);
    if (quick(ctx) && !asking(ctx)) for (let i = 1; i <= burst(ctx); i++) out.push(s.quickAt + i * secs(s) * 1000);
    for (let k = parts(ctx) - 1; k >= 0; k--) {   // mỗi lần đói thêm. Các mốc cách nhau ít nhất 5 phút, nên mốc nào sát mốc khác thì dồn lại
      const at = (s.at || ctx.now) + (s.food - k) * BITE + 1000, near = out.find(x => Math.abs(x - at) < 300000);
      if (near === undefined) out.push(at); else if (near < at) out.push(near + 300000);
    }
    if (fresh(ctx)) out.push(s.sayAt + SAYING + 1000);
    if (asking(ctx)) out.push(s.quiz.at + ASKING + 1000);
    return [...new Set(out)].filter(at => at > ctx.now).sort((a, b) => a - b).map(at => ({ at, state: {} }));
  },
  render(ctx) {
    const f = ctx.family, s = ctx.state, quiz = asking(ctx) ? s.quiz : null, [en, ipa, vi] = wordAt(quiz ? quiz.word : shown(ctx));
    const col = { ...root, align: "leading", spacing: 0 }, gap = min => Spacer({ minLength: min }), LOW = { horizontal: -4, bottom: -4 };
    const word = (size, o) => t(en, size, "bold", { color: accent, accentable: true, minScale: 0.6, ...LEFT, ...o });
    const sound = (size, o) => second("/" + ipa + "/", size, { minScale: 0.6, ...LEFT, ...o });
    const means = (size, o) => t(vi, size, "semibold", { minScale: 0.7, ...LEFT, ...o });
    const pet = cell => Button({ action: "swap" }, drawPet(ctx, cell));   // chạm vào thú cưng để đổi con khác
    const idle = fast(s) && !quick(ctx);
    const stop = Button({ action: "stop" }, Icon("x", { label: "Dừng", font: 17, weight: "bold", color: INK, width: 32, height: 32, border: { color: { color: INK, opacity: 0.2 }, width: 1 }, clip: "circle" }));
    const page = SPEAK + encodeURIComponent(en) + "/" + s.batch.join(",") + (quiz ? "/quiz" : "");   // say.html#<từ>/<các từ đang học>, đang hỏi thì giấu nghĩa
    const lit = !!globalThis.autoOn?.(), autoInk = lit ? P("#FFC79B", "#3C1E01") : INK;   // bản web: đang bật thì nút tô đậm
    const auto = (side = 12) => Link(page + "/auto", HStack({ spacing: 4, height: 32, padding: { horizontal: side }, clip: "capsule", background: lit ? INK : P("#FFB06E", "#512A01") }, Icon("speaker-high", { font: 17, style: "fill", color: autoInk }), t(globalThis.AUTO_LABEL?.() ?? "Tự đọc", 15, "semibold", { color: autoInk, fixedSize: true })));
    const hear = Link(page, Icon("speaker-high", { label: "Nghe phát âm", font: 17, style: "fill", color: INK, width: 32, height: 32, border: { color: { color: INK, opacity: 0.2 }, width: 1 }, clip: "circle" }));
    const feed = parts(ctx) >= FULL_FOOD ? "Ôn thêm" : "Cho ăn";
    const pace = (name, o) => Button({ action: "pace" }, HStack({ spacing: 6, clip: "capsule", border: { color: { color: INK, opacity: 0.2 }, width: 1 }, ...o }, Icon(idle ? "play" : "clock", { font: 17, weight: "semibold", color: INK, label: idle ? "Chạy lại" : "Đổi nhịp" }), t(name, 15, "semibold", { padding: { trailing: 4 } })));
    const choice = i => {   // trả lời sai: ô sai mờ đi, ô đúng đậm lên và là nút đi tiếp
      const missed = quiz.miss !== undefined, key = missed && i === quiz.word;
      return Button({ action: "answer", args: { pick: i }, hidden: missed && !key }, VStack({ ...WIDE, height: f === "small" || f === "medium" ? 36 : 40, padding: { horizontal: 8 }, cornerRadius: 14, background: key ? INK : P("#FFB06E", "#512A01") }, t(wordAt(i)[quiz.kind === "pick" ? 0 : 2], 13, "semibold", { lineLimit: 2, textAlign: "center", ...(key ? { color: P("#FFC79B", "#3C1E01") } : {}) })));
    };
    const grid = picks => VStack({ spacing: 8, margin: LOW, ...WIDE }, HStack({ spacing: 8 }, choice(picks[0]), choice(picks[1])), HStack({ spacing: 8 }, choice(picks[2]), choice(picks[3])));

    if (f === "small") {
      if (quiz) {   // chỉ đủ chỗ cho 2 đáp án
        const wrong = quiz.miss ?? quiz.picks.find(i => i !== quiz.word);
        return VStack(col, HStack({ align: "top", spacing: 4, ...WIDE }, word(en.length > 9 ? 15 : 17, { lineLimit: en.includes(" ") ? 2 : 1, height: 36 }), VStack({ margin: { top: -4, trailing: -4 } }, stop)), gap(4), VStack({ spacing: 8, margin: LOW, ...WIDE }, quiz.picks.filter(i => i === quiz.word || i === wrong).map(choice)));
      }
      return VStack(col, HStack({ align: "top", spacing: 8, ...WIDE }, drawPet(ctx, 2.3), VStack({ align: "leading", spacing: 8, ...LEFT }, meal(ctx, 9),
        Button({ action: "feed" }, Icon("bowl-food", { font: 17, style: "fill", color: root.containerBackground.linear[0], label: feed, ...WIDE, height: 36, background: INK, clip: "capsule" })))),
        gap(4), Link(page + "/auto", HStack({ spacing: 4, height: 38, ...WIDE }, word(en.includes(" ") ? 15 : 17, { lineLimit: en.includes(" ") ? 2 : 1 }), Icon("speaker-high", { font: 20, style: "fill", color: INK, label: "Tự đọc" }))), means(15));
    }
    if (f === "medium") {
      if (quiz) return VStack(col, HStack({ align: "top", spacing: 8, ...WIDE }, word(28, { height: 34 }), VStack({ height: 34 }, meal(ctx, 11)), VStack({ margin: { top: -4, trailing: -4 } }, stop)), gap(4), grid(quiz.picks));
      return HStack({ ...root, spacing: 16 }, VStack({ spacing: 6, width: 86 }, pet(3.55), t(moodOf(ctx), 15, "semibold", { minScale: 0.8 }), meal(ctx, 11)),
        VStack({ align: "leading", spacing: 0, ...FULL }, HStack({ align: "baseline", spacing: 8, ...WIDE }, word(20), second(kilos(ctx), 15, { fixedSize: true })), HStack({ spacing: 8, ...WIDE }, sound(15), auto(8)), means(15), gap(4),
          HStack({ spacing: 8, margin: { trailing: -4, bottom: -4 }, ...WIDE }, main(feed, "feed", undefined, { ...WIDE, height: 32, padding: { horizontal: 4 } }), pace(paceName(s), { width: 106, height: 32 }))));
    }
    const xl = f === "extraLarge", cell = xl ? 6.6 : 4.4;
    const head = HStack({ spacing: 16, ...WIDE }, pet(cell), VStack({ align: "leading", spacing: 6, ...LEFT }, t(moodOf(ctx), 28, "bold", { minScale: 0.7 }), meal(ctx, 16), second(buildOf(ctx).name + " · " + kilos(ctx)), second("Đã thuộc " + known(s) + "/" + TOTAL.toLocaleString("vi-VN") + (late(ctx) ? " · chờ gửi" : ""), 15, { minScale: 0.7, ...LEFT })));
    const lesson = [word(xl ? 34 : 28), sound(xl ? 17 : 15, { padding: { top: 6 } })];
    const list = n => VStack({ align: "leading", spacing: 12, ...LEFT }, HStack({ spacing: 8, ...WIDE }, t("Đang học", 17, "semibold", LEFT), auto()), s.batch.filter(i => has(i) && (i !== shown(ctx) || quiz)).slice(0, n).map(i => HStack({ spacing: 8, ...WIDE }, t(wordAt(i)[0], 15, "semibold", { width: 128, minScale: 0.8, frameAlign: "leading" }), second(quiz ? "" : wordAt(i)[2], 15, { lineLimit: 1, minScale: 0.7, ...LEFT }), second((s.hits[i] || 0) + "/" + HITS))));
    if (quiz?.kind && globalThis.askView) return askView(ctx, { col, head, lesson, means, hear, stop, gap, LOW, grid });
    return VStack(col, head, gap(12), quiz ? HStack({ align: "top", spacing: 8, ...WIDE }, VStack({ align: "leading", spacing: 0, ...LEFT }, lesson), hear, stop) : HStack({ align: "top", spacing: 8, ...WIDE }, VStack({ align: "leading", spacing: 0, ...LEFT }, lesson), hear), quiz ? null : means(20, { padding: { top: 6 } }), xl ? [gap(12), list(quiz ? 4 : 5)] : quiz ? null : [gap(8), auto()], gap(12),
      quiz ? grid(quiz.picks) : HStack({ spacing: 8, margin: LOW, ...WIDE }, main(feed, "feed", undefined, WIDE), pace("Mỗi " + paceName(s), { height: 40, width: 148 })));
  },
  lockScreen: {
    circular: ctx => Gauge({ value: food(ctx), max: FULL_FOOD, valueLabel: String(parts(ctx)), label: "Độ no", style: "circularCapacity" }),
    rectangular: ctx => { const w = wordAt(shown(ctx)); return VStack({ align: "leading", spacing: 0, ...LEFT }, Text(w[0], { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.7 }), Text("/" + w[1] + "/", { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" }), Text(w[2], { font: 15, lineLimit: 1, minScale: 0.7 })); },
    inline: ctx => { const w = wordAt(shown(ctx)), both = w[0] + ": " + w[2]; return Text(both.length > 24 ? w[0] : both, { lineLimit: 1 }); },
  },
};
