// Các khối dựng hình mà widget.js gọi (VStack, Text, Button...), vẽ bằng HTML thay cho SwiftUI.
// Chỉ có những khối và thuộc tính mà widget này dùng. Widget dùng thêm khối nào thì thêm vào đây.
const NODE = Symbol("node");
const isNode = x => !!x && x[NODE] === true;
const isProps = x => !!x && typeof x === "object" && !Array.isArray(x) && !isNode(x);

function nodeMaker(type) {
  return (...args) => {
    const props = {}, kids = [];
    for (const a of args.flat(Infinity)) {
      if (isProps(a)) Object.assign(props, a);
      else if (type === "Icon" && typeof a === "string") props.name = a;
      else if (type === "Link" && typeof a === "string") props.url = a;
      else if (a !== null && a !== undefined && typeof a !== "boolean") kids.push(a);
    }
    if (type === "Text") return { [NODE]: true, type, props, kids: [], text: kids.join("") };
    return { [NODE]: true, type, props, kids: kids.map(k => (isNode(k) ? k : Text(k))) };
  };
}
for (const type of ["VStack", "HStack", "ZStack", "Spacer", "Text", "Icon", "Button", "Circle", "Dots", "Gauge", "Link", "Input"]) window[type] = nodeMaker(type);

const darkMode = matchMedia("(prefers-color-scheme: dark)");
function css(color) {   // "#RRGGBB", { light, dark } hoặc { color, opacity }
  if (!color || typeof color === "string") return color;
  if ("light" in color) return css(darkMode.matches ? color.dark : color.light);
  return `color-mix(in srgb, ${css(color.color)} ${color.opacity * 100}%, transparent)`;
}
const sides = v => (typeof v === "number" ? [v, v, v, v] : [v.top ?? v.vertical ?? 0, v.trailing ?? v.horizontal ?? 0, v.bottom ?? v.vertical ?? 0, v.leading ?? v.horizontal ?? 0]);
const px = v => sides(v).map(n => n + "px").join(" ");

// Khối nào muốn chiếm hết chỗ trống theo một chiều
const wants = (node, axis) => {
  const p = node.props, [fixed, max] = axis === "w" ? ["width", "maxWidth"] : ["height", "maxHeight"];
  if (p[fixed] !== undefined) return false;
  if (p[max] === "infinity") return true;
  return node.kids.some(k => (k.type === "Spacer" ? (node.type === "HStack") === (axis === "w") : wants(k, axis)));
};
const FLEX = { leading: "flex-start", center: "center", trailing: "flex-end", top: "flex-start", bottom: "flex-end", baseline: "baseline" };

function draw(node, parent, act) {
  const p = node.props, el = document.createElement({ Button: "button", Link: "a" }[node.type] ?? "div"), st = el.style;
  const row = parent === "HStack", w = wants(node, "w"), h = wants(node, "h");

  st.minWidth = "0";
  st.flex = (row ? w : h) ? "1 1 0" : p.fixedSize || node.type === "Icon" || node.type === "Dots" || (row ? p.width : p.height) !== undefined ? "none" : "0 1 auto";
  if (row ? h : w) st.alignSelf = "stretch";
  if (p.width !== undefined) st.width = p.width + "px";
  if (p.height !== undefined) st.height = p.height + "px";
  if (p.padding) st.padding = px(p.padding);
  if (p.margin) st.margin = px(p.margin);
  if (p.color) st.color = css(p.color);
  if (p.background) st.background = css(p.background);
  if (p.cornerRadius) st.borderRadius = p.cornerRadius + "px";
  if (p.clip) st.borderRadius = "999px";
  if (p.border) st.boxShadow = `inset 0 0 0 ${p.border.width}px ${css(p.border.color)}`;
  if (p.hidden && node.type !== "Button") st.visibility = "hidden";

  if (node.type === "VStack" || node.type === "HStack" || node.type === "Button" || node.type === "Link") {
    const across = node.type === "HStack", side = FLEX[p.align ?? "center"], frame = FLEX[p.frameAlign ?? "center"];
    st.display = "flex";
    st.flexDirection = across ? "row" : "column";
    st.gap = (p.spacing ?? 0) + "px";
    st.alignItems = side;
    st.justifyContent = across ? frame : "center";
    const kids = node.kids.map(k => draw(k, node.type, act));
    if (!across && p.frameAlign && !p.align) st.alignItems = frame;
    el.append(...kids);
  }
  if (node.type === "Button") {
    el.type = "button";
    el.disabled = !!p.hidden;
    el.onclick = () => (p.tap ? p.tap() : act(p.action, p.args));
  }
  if (node.type === "Input") {   // ô gõ, chỉ bản web có. Chữ đang gõ giữ trong p.draft để vẽ lại không mất
    const box = document.createElement("input");
    Object.assign(box, { value: p.draft.text, placeholder: p.hint, lang: "en", autocomplete: "off", spellcheck: false, enterKeyHint: "go" });
    box.setAttribute("autocapitalize", "none"); box.setAttribute("autocorrect", "off"); box.setAttribute("aria-label", p.name);
    box.oninput = () => { p.draft.text = box.value; };
    box.onkeydown = e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); p.enter(); } };
    el.append(box);
  }
  if (node.type === "Link") {   // đường dẫn đọc phát âm thì đọc ngay, không rời trang
    el.href = p.url;
    if (p.url.startsWith(SPEAK)) el.onclick = e => {
      e.preventDefault();
      const [word, ...rest] = p.url.slice(SPEAK.length).split("/");
      if (rest.includes("auto")) toggleAuto(); else speak(decodeURIComponent(word));
    };
  }
  if (node.type === "ZStack") {
    st.display = "grid"; st.placeItems = "center";
    for (const k of node.kids) { const kid = draw(k, "ZStack", act); kid.style.gridArea = "1 / 1"; el.append(kid); }
  }
  if (node.type === "Spacer") {
    st.flex = `1 1 ${p.minLength ?? 8}px`;
    st[row ? "minWidth" : "minHeight"] = (p.minLength ?? 8) + "px";
  }
  if (node.type === "Circle") { st.background = css(p.fill); st.borderRadius = "50%"; }
  if (node.type === "Text") {
    const text = document.createElement("span");
    text.textContent = node.text;
    el.append(text);
    st.fontSize = p.font + "px";
    st.fontWeight = { regular: 400, semibold: 600, bold: 700 }[p.weight ?? "regular"];
    st.lineHeight = p.lineLimit > 1 ? `calc(1.2em + 3px)` : "1.2";
    st.textAlign = p.textAlign ?? { leading: "left", trailing: "right" }[p.frameAlign] ?? "center";
    st.maxWidth = "100%"; st.overflow = "hidden";
    st.whiteSpace = p.lineLimit === 1 ? "nowrap" : "normal";
    text.style.display = p.lineLimit === 1 ? "inline" : "-webkit-box";
    if (p.lineLimit === 1) st.textOverflow = "ellipsis";
    else Object.assign(text.style, { webkitBoxOrient: "vertical", webkitLineClamp: String(p.lineLimit ?? 9), overflow: "hidden" });
    if (p.minScale) { el.dataset.font = p.font; el.dataset.least = p.minScale; }
  }
  if (node.type === "Icon") {
    st.display = "grid"; st.placeItems = "center";
    const size = p.font ?? 17, bold = ["semibold", "bold"].includes(p.weight);
    el.innerHTML = `<svg viewBox="0 0 256 256" width="${size}" height="${size}" fill="currentColor" aria-hidden="true"${bold ? ' stroke="currentColor" stroke-width="10"' : ""}><path d="${ICONS[p.name]}"/></svg>`;
  }
  if (node.type === "Dots") {   // lưới ô vuông: gộp các ô liền nhau cùng màu trong một hàng
    const cols = p.columns, cells = p.data, rects = [];
    for (let i = 0; i < cells.length;) {
      let n = 1;
      while ((i + n) % cols && cells[i + n] === cells[i]) n++;
      if (cells[i]) rects.push(`<rect x="${i % cols}" y="${Math.floor(i / cols)}" width="${n}" height="1" fill="${cells[i]}"/>`);
      i += n;
    }
    el.innerHTML = `<svg viewBox="0 0 ${cols} ${cells.length / cols}" width="100%" height="100%" shape-rendering="crispEdges" aria-hidden="true">${rects.join("")}</svg>`;
  }
  if (p.label) { el.setAttribute("role", "img"); el.setAttribute("aria-label", p.label); }
  return el;
}

function fitTexts(root) {   // minScale: thu nhỏ chữ cho vừa một dòng
  for (const el of root.querySelectorAll("[data-least]")) {
    const font = +el.dataset.font, least = font * el.dataset.least;
    for (let size = font; size > least && el.firstChild.getBoundingClientRect().width > el.getBoundingClientRect().width; ) el.style.fontSize = (size = Math.max(least, size - 0.5)) + "px";
  }
}
