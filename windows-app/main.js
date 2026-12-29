// Ứng dụng Windows: mở bản web trong cửa sổ riêng, nằm ở khay hệ thống. Bài học, tài khoản và cập nhật đều đến từ bản web.
const { app, BrowserWindow, Menu, Tray, nativeImage, screen, session, shell } = require("electron");
const fs = require("node:fs"), path = require("node:path");
const { place } = require("./window.js");

const HOME = "https://laswy.github.io/Flashcard/", NAME = "Thú cưng từ vựng";
const ALLOWED = ["clipboard-sanitized-write", "screen-wake-lock"];   // chép mã khôi phục, giữ màn hình sáng khi tự đọc
const HIDDEN = "--hidden";   // mở cùng Windows thì nằm sẵn ở khay
const settingsFile = path.join(app.getPath("userData"), "window.json");
let settings = { onTop: true, told: false, bounds: null }, win = null, tray = null, quitting = false;

function readSettings() {
  try { settings = { ...settings, ...JSON.parse(fs.readFileSync(settingsFile, "utf8")) }; } catch {}   // lần đầu, hoặc tệp hỏng: dùng mặc định
}
function saveSettings() {
  try { fs.writeFileSync(settingsFile, JSON.stringify(settings)); } catch (e) { console.error("settings", e); }
}

function reveal() {
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}
function setOnTop(on) {
  settings.onTop = on;
  win.setAlwaysOnTop(on);
  saveSettings();
}
const loginItem = { args: [HIDDEN] };
const menu = () => Menu.buildFromTemplate([
  { label: "Mở " + NAME.toLowerCase(), click: reveal },
  { label: "Tải lại", click: () => { win.loadURL(HOME).catch(() => {}); reveal(); } },
  { type: "separator" },
  { label: "Luôn nằm trên cửa sổ khác", type: "checkbox", checked: settings.onTop, click: item => setOnTop(item.checked) },
  { label: "Mở cùng Windows", type: "checkbox", checked: app.getLoginItemSettings(loginItem).openAtLogin, click: item => app.setLoginItemSettings({ ...loginItem, openAtLogin: item.checked }) },
  { type: "separator" },
  { label: "Thoát", click: () => app.quit() },
]);

const isHome = url => url.startsWith(HOME);
function openOutside(url) { if (/^https:\/\//.test(url)) shell.openExternal(url); }

function createWindow() {
  const main = screen.getPrimaryDisplay(), areas = [main, ...screen.getAllDisplays().filter(d => d.id !== main.id)].map(d => d.workArea);
  win = new BrowserWindow({
    ...place(settings.bounds, areas), minWidth: 280, minHeight: 460,
    title: NAME, icon: path.join(__dirname, "icon.png"), backgroundColor: "#FFC79B",
    alwaysOnTop: settings.onTop, maximizable: false, fullscreenable: false, show: false,
    webPreferences: { autoplayPolicy: "no-user-gesture-required" },   // để tự đọc từ ngay khi mở
  });
  win.webContents.setWindowOpenHandler(({ url }) => { openOutside(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", e => { if (!isHome(e.url)) { e.preventDefault(); openOutside(e.url); } });
  win.webContents.on("did-fail-load", (e, code, why, url, isMainFrame) => {
    if (isMainFrame && code !== -3 && isHome(url)) win.loadFile("offline.html");   // -3: lần tải bị lần sau thay thế
  });
  const keep = () => { if (!win.isMinimized()) settings.bounds = win.getBounds(); saveSettings(); };
  win.on("moved", keep);
  win.on("resized", keep);
  win.on("close", e => {
    if (quitting) return;
    e.preventDefault();
    win.hide();
    if (!settings.told) {
      settings.told = true;
      saveSettings();
      tray.displayBalloon({ title: NAME, content: "Ứng dụng vẫn chạy ở khay hệ thống. Bấm vào biểu tượng để mở lại, bấm chuột phải để thoát." });
    }
  });
  if (!process.argv.includes(HIDDEN)) win.once("ready-to-show", reveal);
  win.loadURL(HOME).catch(() => {});   // did-fail-load lo phần lỗi
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.setAppUserModelId("io.github.laswy.vocabpet");
  Menu.setApplicationMenu(null);
  app.on("second-instance", () => { if (win) reveal(); });
  app.on("before-quit", () => { quitting = true; });
  app.on("window-all-closed", () => app.quit());
  app.whenReady().then(() => {
    readSettings();
    const allowed = (contents, permission) => ALLOWED.includes(permission);
    session.defaultSession.setPermissionCheckHandler(allowed);
    session.defaultSession.setPermissionRequestHandler((contents, permission, done) => done(allowed(contents, permission)));
    createWindow();
    tray = new Tray(nativeImage.createFromPath(path.join(__dirname, "icon.png")).resize({ width: 32, height: 32 }));
    tray.setToolTip(NAME);
    tray.on("click", () => (win.isVisible() && !win.isMinimized() ? win.hide() : reveal()));
    tray.on("right-click", () => tray.popUpContextMenu(menu()));   // dựng lại mỗi lần, để dấu chọn luôn đúng
  });
}
