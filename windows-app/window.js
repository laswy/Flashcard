// Chọn chỗ đặt cửa sổ: dùng lại chỗ cũ nếu còn nằm trên một màn hình, không thì góc dưới bên phải màn hình chính.
const SIZE = { width: 380, height: 680 }, GAP = 12, GRIP = 80;   // GRIP: phần tối thiểu còn thấy được để kéo cửa sổ

function place(saved, areas) {
  const valid = saved && ["x", "y", "width", "height"].every(k => Number.isFinite(saved[k]));
  const seen = valid && areas.some(a =>
    Math.min(saved.x + saved.width, a.x + a.width) - Math.max(saved.x, a.x) >= GRIP && saved.y >= a.y && saved.y <= a.y + a.height - GRIP);
  if (seen) return { x: saved.x, y: saved.y, width: saved.width, height: saved.height };
  const a = areas[0], width = Math.min(SIZE.width, a.width), height = Math.min(SIZE.height, a.height - 2 * GAP);
  return { x: a.x + a.width - width - GAP, y: a.y + a.height - height - GAP, width, height };
}
module.exports = { place };
