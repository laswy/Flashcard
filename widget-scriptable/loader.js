// Thú cưng từ vựng: tiện ích iPhone cho app Scriptable. Dán cả đoạn này vào một script mới.
// Mã dưới đây mở được tiến độ của bạn, đừng gửi cho ai. Đổi mật khẩu bằng mã khôi phục thì mã này hết hiệu lực.
const KEY = "__KEY__";
const SITE = "__SITE__";
const files = FileManager.local();
const at = part => files.joinPath(files.documentsDirectory(), "thu-cung-tu-vung-" + part);
async function part(name, path) {   // lấy bản mới nhất từ trang web, mất mạng thì dùng bản đã lưu
  try {
    const request = new Request(SITE + path);
    request.timeoutInterval = 10;
    const text = await request.loadString();
    if (request.response.statusCode === 200) { files.writeString(at(name), text); return text; }
  } catch (e) { console.log(e); }
  if (!files.fileExists(at(name))) throw new Error("Cần có mạng trong lần chạy đầu tiên.");
  return files.readString(at(name));
}
const [rules, app] = await Promise.all([part("rules.js", "widget-vocab/widget.js"), part("app.js", "widget-scriptable/app.js")]);
await eval("(async kit => {" + app + "\n})")({ KEY, SITE, files, at, rules });
Script.complete();
