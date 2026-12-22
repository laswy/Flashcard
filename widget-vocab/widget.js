// Từ vựng ngắn chuyên ngành cơ khí và QA/QC: [từ, phiên âm, nghĩa, nhóm, ví dụ, nghĩa ví dụ]
const WORDS = [
  ["Bolt", "/boʊlt/", "Bu lông", "M", "Tighten the bolt.", "Siết chặt bu lông."],
  ["Defect", "/ˈdiːfekt/", "Khuyết tật", "Q", "We found a defect.", "Chúng tôi phát hiện một lỗi."],
  ["Batch", "/bætʃ/", "Lô hàng", "P", "This batch is ready.", "Lô này đã sẵn sàng."],
  ["Invoice", "/ˈɪnvɔɪs/", "Hóa đơn", "F", "Please send the invoice.", "Vui lòng gửi hóa đơn."],
  ["Gear", "/ɡɪr/", "Bánh răng", "M", "The gear is worn.", "Bánh răng bị mòn."],
  ["Deadline", "/ˈdedlaɪn/", "Hạn chót", "O", "The deadline is Friday.", "Hạn chót là thứ Sáu."],
  ["Scrap", "/skræp/", "Phế phẩm", "Q", "Put the scrap in the red bin.", "Bỏ phế phẩm vào thùng đỏ."],
  ["Pallet", "/ˈpælət/", "Tấm kê hàng", "L", "Move the pallet here.", "Chuyển tấm kê hàng lại đây."],
  ["Shaft", "/ʃæft/", "Trục", "M", "Check the shaft first.", "Kiểm tra trục trước."],
  ["Weld", "/weld/", "Mối hàn", "M", "The weld has a crack.", "Mối hàn bị nứt."],
  ["Record", "/ˈrekərd/", "Hồ sơ", "Q", "Keep the record safe.", "Giữ hồ sơ cẩn thận."],
  ["Budget", "/ˈbʌdʒɪt/", "Ngân sách", "F", "The budget is small.", "Ngân sách nhỏ."],
  ["Nut", "/nʌt/", "Đai ốc", "M", "The nut is loose.", "Đai ốc bị lỏng."],
  ["Rework", "/ˌriːˈwɜːrk/", "Gia công lại", "Q", "These parts need rework.", "Các chi tiết này cần gia công lại."],
  ["Urgent", "/ˈɜːrdʒənt/", "Khẩn cấp", "O", "This order is urgent.", "Đơn hàng này khẩn cấp."],
  ["Forklift", "/ˈfɔːrklɪft/", "Xe nâng", "L", "The forklift is in use.", "Xe nâng đang được dùng."],
  ["Valve", "/vælv/", "Van", "M", "Close the valve.", "Đóng van lại."],
  ["Casting", "/ˈkæstɪŋ/", "Đúc", "P", "Casting takes two hours.", "Việc đúc mất hai giờ."],
  ["Gauge", "/ɡeɪdʒ/", "Dụng cụ đo", "Q", "Use this gauge.", "Hãy dùng dụng cụ đo này."],
  ["Profit", "/ˈprɑːfɪt/", "Lợi nhuận", "F", "Profit went up.", "Lợi nhuận đã tăng."],
  ["Belt", "/belt/", "Dây đai", "M", "Replace the belt.", "Thay dây đai."],
  ["Agenda", "/əˈdʒendə/", "Lịch họp", "O", "Read the agenda.", "Hãy đọc lịch họp."],
  ["Screw", "/skruː/", "Vít", "M", "One screw is missing.", "Thiếu một con vít."],
  ["Rack", "/ræk/", "Giá kệ", "L", "Put it on the rack.", "Đặt nó lên giá kệ."],
  ["Hold", "/hoʊld/", "Tạm giữ", "Q", "Put this lot on hold.", "Tạm giữ lô này."],
  ["Spring", "/sprɪŋ/", "Lò xo", "M", "The spring is broken.", "Lò xo bị gãy."],
  ["Jig", "/dʒɪɡ/", "Đồ gá", "P", "Fix the part on the jig.", "Cố định chi tiết trên đồ gá."],
  ["Risk", "/rɪsk/", "Rủi ro", "O", "The risk is low.", "Rủi ro thấp."],
  ["Seal", "/siːl/", "Phớt", "M", "The seal leaks oil.", "Phớt bị rò dầu."],
  ["Discount", "/ˈdɪskaʊnt/", "Chiết khấu", "F", "Ask for a discount.", "Hãy hỏi chiết khấu."],
  ["Pump", "/pʌmp/", "Máy bơm", "M", "Turn off the pump.", "Tắt máy bơm."],
  ["Packing", "/ˈpækɪŋ/", "Đóng gói", "P", "Packing starts at ten.", "Đóng gói bắt đầu lúc mười giờ."],
  ["Sampling", "/ˈsæmplɪŋ/", "Lấy mẫu", "Q", "Sampling is done daily.", "Lấy mẫu được làm hằng ngày."],
  ["Barcode", "/ˈbɑːrkoʊd/", "Mã vạch", "L", "Scan the barcode.", "Quét mã vạch."],
  ["Bearing", "/ˈberɪŋ/", "Vòng bi", "M", "The bearing is noisy.", "Vòng bi kêu to."],
  ["Update", "/ˈʌpdeɪt/", "Cập nhật", "O", "Send me an update.", "Gửi cho tôi bản cập nhật."],
  ["Sensor", "/ˈsensər/", "Cảm biến", "M", "Clean the sensor.", "Lau sạch cảm biến."],
  ["Evidence", "/ˈevɪdəns/", "Bằng chứng", "Q", "Show the evidence.", "Đưa ra bằng chứng."],
  ["Payment", "/ˈpeɪmənt/", "Thanh toán", "F", "The payment is late.", "Khoản thanh toán bị trễ."],
  ["Washer", "/ˈwɑːʃər/", "Vòng đệm", "M", "Add a washer here.", "Thêm một vòng đệm ở đây."],
];
const KINDS = { M: ["Cơ khí", "wrench"], Q: ["Chất lượng", "seal-check"], P: ["Sản xuất", "factory"], L: ["Kho vận", "truck"], O: ["Văn phòng", "chat-text"], F: ["Tài chính", "coins"] };
const PACES = [5, 15, 30, 60];   // phút
const AHEAD = 240;               // các từ xếp sẵn cho 2 lần refreshMinutes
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
const { t, second, main, quiet, pair, box, accent, root, well } = system({ ground: P("#FFC79B", "#3C1E01"), well: P("#FFB06E", "#512A01"), ink: P("#321800", "#FEEFE3"), gray: P("#321800BF", "#FEEFE3B8"), accent: P("#6B3900", "#FFB578"), muted: P("#321800B8", "#FEEFE39E") });

const slot = (now, every) => Math.floor(now / (every * 60000));
const indexOf = ctx => ((slot(ctx.now, ctx.state.every) + ctx.state.skip) % WORDS.length + WORDS.length) % WORDS.length;
const wordOf = (ctx, ahead = 0) => WORDS[(indexOf(ctx) + ahead) % WORDS.length];

widget = {
  layout: 2,
  initialState: { every: 15, skip: 0 }, refreshMinutes: AHEAD / 2,
  leftOut: { small: ["pace"] },
  actions: {
    next(ctx) { ctx.state.skip = (ctx.state.skip + 1) % WORDS.length; },
    pace(ctx) {   // giữ nguyên từ đang hiện khi đổi chu kỳ
      const shown = indexOf(ctx);
      ctx.state.every = PACES[(PACES.indexOf(ctx.state.every) + 1) % PACES.length];
      ctx.state.skip = (shown - slot(ctx.now, ctx.state.every) % WORDS.length + WORDS.length) % WORDS.length;
    },
  },
  timeline(ctx) {
    const ms = ctx.state.every * 60000, first = (slot(ctx.now, ctx.state.every) + 1) * ms;
    return Array.from({ length: Math.ceil(AHEAD / ctx.state.every) + 1 }, (_, i) => ({ at: first + i * ms, state: {} }));
  },
  render(ctx) {
    const f = ctx.family, [en, ipa, vi, kind, said, saidVi] = wordOf(ctx), [kindName, icon] = KINDS[kind];
    const col = { ...root, align: "leading", spacing: 0 }, gap = min => Spacer({ minLength: min });
    const word = (size, o) => t(en, size, "bold", { color: accent, accentable: true, ...LEFT, ...o });
    const sound = size => second(ipa, size, LEFT);
    const next = o => quiet("Từ khác", "next", undefined, o), pace = o => quiet("Mỗi " + ctx.state.every + " phút", "pace", undefined, { icon: "clock", width: 148, ...o });

    if (f === "small") return VStack(col, word(20), second(ipa, 15, { ...LEFT, padding: { top: 4 } }), t(vi, 15, "semibold", { ...LEFT, padding: { top: 6 } }), gap(8),
      VStack({ margin: { horizontal: -4, bottom: -4 }, ...WIDE }, next(WIDE)));

    const picture = Icon(icon, { font: 48, style: "duotone", color: accent, fill: P("#FF8A2B", "#9A5210"), label: kindName });

    if (f === "medium") return VStack(col,
      HStack({ align: "top", spacing: 12, ...WIDE },
        VStack({ align: "leading", spacing: 0, ...LEFT }, word(28), sound(15), t(vi, 17, "semibold", { ...LEFT, padding: { top: 4 } })),
        picture),
      gap(8), HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 }, ...LEFT }, next(), pace()));

    const lesson = HStack({ align: "top", spacing: 12, ...WIDE },
      VStack({ align: "leading", spacing: 0, ...LEFT }, second(kindName), word(34, { padding: { top: 6 } }), sound(15), t(vi, 20, "semibold", { ...LEFT, padding: { top: 6 } })), picture);
    const example = box({ ...LEFT, spacing: 6, padding: { horizontal: 16, vertical: 14 }, margin: { horizontal: -4 } }, t(said, 15, "semibold", { lineLimit: 2, ...LEFT }), second(saidVi, 15, { lineLimit: 2, ...LEFT }));
    const controls = HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 }, ...WIDE }, main("Từ khác", "next", undefined, WIDE), pace({ height: 40 }));
    const coming = n => VStack({ align: "leading", spacing: 14, ...LEFT }, t("Tiếp theo", 17, "semibold", LEFT), Array.from({ length: n }, (_, i) => wordOf(ctx, i + 1)).map(w => HStack({ align: "top", spacing: 12, ...WIDE }, pair(w[0], w[2]), second(w[1], 15, { width: 110, frameAlign: "trailing", minScale: 0.87 }))));

    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, lesson, gap(12), example, gap(12), controls),
      VStack({ align: "leading", spacing: 0, ...FULL }, coming(5), gap(0)));
    return VStack(col, lesson, gap(12), example, f === "extraLarge" ? [gap(16), coming(3)] : null, gap(12), controls);
  },
  extraWide: ctx => widget.render({ ...ctx, family: "extraWide" }),
  lockScreen: {
    circular: ctx => { const w = wordOf(ctx); return VStack({ spacing: 0 }, Icon(KINDS[w[3]][1], { font: 17, style: "fill", label: KINDS[w[3]][0] }), Text(w[0], { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6, width: 48 })); },
    rectangular: ctx => { const w = wordOf(ctx); return VStack({ align: "leading", spacing: 0, ...LEFT }, Text(w[0], { font: 15, weight: "semibold", lineLimit: 1 }), Text(w[1], { font: 15, lineLimit: 1, color: "secondary" }), Text(w[2], { font: 15, lineLimit: 1 })); },
    inline: ctx => { const w = wordOf(ctx); return Text(w[0] + ": " + w[2], { lineLimit: 1 }); },
  },
};
