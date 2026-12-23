// Thanh tài khoản và các màn hình: đăng nhập, tạo tài khoản, quên mật khẩu, tài khoản của tôi.
// Đổi tài khoản thì tải lại trang, nên phần học không cần biết ai đang đăng nhập.
let moving = false;   // đang đổi tài khoản: phần học thôi ghi vào ngăn cũ
{
  const bar = document.getElementById("account"), sheet = document.getElementById("sheet");
  const ERRORS = {
    taken: "Tên này đã có người dùng.", wrong: "Sai tên hoặc mật khẩu.", "wrong-code": "Sai tên hoặc mã khôi phục.",
    locked: "Sai quá nhiều lần. Thử lại sau 15 phút.", busy: "Quá nhiều lần thử. Chờ một phút rồi thử lại.",
    name: "Tên gồm 3 đến 20 ký tự: chữ không dấu, số hoặc dấu gạch dưới.", password: "Mật khẩu cần 8 đến 128 ký tự.",
    "no-progress": "Liên kết này không có tiến độ nào.", "signed out": "Phiên đăng nhập đã hết. Tải lại trang để đăng nhập.",
    offline: "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.", unsent: "Còn câu trả lời chưa gửi lên máy chủ. Kiểm tra mạng rồi thử lại.",
    storage: "Trình duyệt này không cho lưu dữ liệu. Tắt chế độ ẩn danh rồi thử lại.",
  };
  const refuse = why => { throw Object.assign(new Error(why), { why }); };
  async function call(step, body, method = "POST") {
    let r, got;
    try {
      r = await fetch(SERVER + "/account" + step, { method, headers: { "Content-Type": "application/json", ...globalThis.SYNC_HEADERS }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(15000) });
      got = await r.json();
    } catch { refuse("offline"); }
    if (!r.ok) refuse(got.error);
    return got;
  }
  const codeOf = link => (link.trim().startsWith(SERVER + "/s/") ? link.trim().slice((SERVER + "/s/").length) : new URLSearchParams(link.split("#")[1] ?? "").get("sync")?.split("/s/")[1] ?? "");
  const guestState = () => { try { return JSON.parse(store.get(GUEST_SAVE)); } catch { return null; } };

  const keep = () => navigator.storage?.persist?.().catch(() => {});   // xin trình duyệt đừng tự dọn phần đăng nhập
  function enter({ name, token, save }) {
    moving = true;
    const who = { name, token, save };
    if (!store.set(ACCOUNT_KEY, JSON.stringify(who))) refuse("storage");
    store.drop(WELCOME_KEY);
    keep();
    return who;
  }
  function carry(who, kept) {   // tài khoản mới nhận tiến độ đang có trên máy
    const s = guestState();
    if (s) {
      if (!kept) { s.v = 1; s.ops = []; }   // máy chủ đã lưu tiến độ này làm bản đầu tiên
      store.set(saveKey(who), JSON.stringify(s));
    }
    store.drop(GUEST_SAVE); store.drop(LINK_KEY);
  }
  function leave(note) {
    moving = true;
    store.drop(ACCOUNT_KEY); store.set(WELCOME_KEY, "1");
    if (note) try { sessionStorage.setItem(WELCOME_KEY, note); } catch {}
    window.location.reload();
  }

  // ---- Màn hình ----
  const NAME = `<label>Tên đăng nhập<input name="name" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required minlength="3" maxlength="20"></label>`;
  const password = (kind, label = "Mật khẩu") => `<label>${label}<input name="password" type="password" autocomplete="${kind}-password" required ${kind === "new" ? 'minlength="8"' : ""} maxlength="128"></label>`;
  const INSTALL = navigator.standalone || matchMedia("(display-mode: standalone)").matches ? "" : `<details><summary>Cài app lên iPhone</summary><ol><li>Mở trang này bằng Safari.</li><li>Bấm nút Chia sẻ. Nếu không thấy, bấm nút ba chấm trước.</li><li>Chọn Thêm vào Màn hình chính, rồi bấm Thêm.</li><li>Mở app từ màn hình chính và đăng nhập.</li></ol></details>`;
  const GUEST = `<button type="button" class="plain" data-close>Dùng thử không cần tài khoản</button>`;
  const WIDGET = `<details><summary>Tiện ích màn hình chính iPhone</summary><ol><li>Cài app miễn phí <a href="https://apps.apple.com/app/id1405459188" target="_blank" rel="noopener">Scriptable</a>.</li><li>Bấm Tạo mã tiện ích, rồi Chép mã.</li><li>Mở Scriptable, bấm dấu cộng, dán mã, rồi bấm nút chạy để thử.</li><li>Giữ màn hình chính, thêm tiện ích Scriptable.</li><li>Giữ tiện ích, chọn Sửa tiện ích, ở mục Script chọn script vừa dán.</li></ol><p>Mã này chỉ dành cho bạn, đừng gửi cho người khác.</p><form data-do="widget"><p class="error" role="alert"></p><button>Tạo mã tiện ích</button></form></details>`;
  const VIEWS = {
    in: () => `<h1>Đăng nhập</h1><p>Mỗi tài khoản có tiến độ và thú cưng riêng, dùng được trên nhiều máy.</p>
      <form data-do="in">${NAME}${password("current")}<p class="error" role="alert"></p><button class="strong">Đăng nhập</button></form>
      <button type="button" data-view="new">Tạo tài khoản mới</button><button type="button" class="plain" data-view="reset">Quên mật khẩu</button>${GUEST}${INSTALL}`,
    new: () => `<h1>Tạo tài khoản</h1><p>${known(state) ? `Tài khoản mới sẽ giữ ${known(state)} từ đã thuộc trên máy này.` : "Không cần email. Tên gồm chữ không dấu, số hoặc dấu gạch dưới."}</p>
      <form data-do="new">${NAME}${password("new", "Mật khẩu, ít nhất 8 ký tự")}<p class="error" role="alert"></p><button class="strong">Tạo tài khoản</button></form>
      <button type="button" data-view="in">Đã có tài khoản</button>${GUEST}`,
    reset: () => `<h1>Quên mật khẩu</h1><p>Nhập mã khôi phục bạn nhận được khi tạo tài khoản. Các máy khác sẽ bị đăng xuất.</p>
      <form data-do="reset">${NAME}<label>Mã khôi phục<input name="recovery" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label>${password("new", "Mật khẩu mới, ít nhất 8 ký tự")}<p class="error" role="alert"></p><button class="strong">Đổi mật khẩu</button></form>
      <button type="button" data-view="in">Quay lại đăng nhập</button>`,
    code: () => `<h1>Lưu mã khôi phục</h1><p>Đây là cách duy nhất để lấy lại tài khoản khi quên mật khẩu. Mã chỉ hiện một lần.</p>
      <output></output><button type="button" data-copy>Chép mã</button><button type="button" class="strong" data-reload>Tôi đã lưu mã</button>`,
    me: () => `<h1>${ACCOUNT.name}</h1><p>Đã thuộc ${known(state)}/${WORDS.length} từ. Tiến độ tự lưu vào tài khoản. Máy này nhớ đăng nhập cho đến khi bạn đăng xuất.</p>
      <button type="button" class="strong" data-close>Học tiếp</button><form data-do="out"><p class="error" role="alert"></p><button>Đăng xuất</button></form>${INSTALL}${WIDGET}
      <details data-link><summary>Nối với tiến độ của widget</summary><form data-do="link"><label>Liên kết đồng bộ<input name="link" autocomplete="off" required></label><p>Tiến độ hiện tại của tài khoản sẽ được thay bằng tiến độ của widget.</p><p class="error" role="alert"></p><button>Nối và thay tiến độ</button></form></details>
      <details><summary>Tạo mã khôi phục mới</summary><form data-do="recovery">${password("current")}<p class="error" role="alert"></p><button>Tạo mã mới</button></form></details>
      <details><summary>Xóa tài khoản</summary><form data-do="delete"><p>Tài khoản và tiến độ sẽ mất hẳn, không lấy lại được.</p>${password("current")}<p class="error" role="alert"></p><button>Xóa tài khoản</button></form></details>`,
  };
  function show(view, code) {
    const typed = sheet.querySelector("[name=name]")?.value ?? "";
    sheet.innerHTML = VIEWS[view]();
    sheet.dataset.view = view;
    if (typed && sheet.querySelector("[name=name]")) sheet.querySelector("[name=name]").value = typed;
    if (code) sheet.querySelector("output").textContent = code;
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
  }
  const DO = {
    async in(f) { enter(await call("/in", f)); window.location.reload(); },
    async new(f) {
      const s = guestState();
      const got = await call("/new", { ...f, code: codeOf(store.get(LINK_KEY) ?? ""), state: s && Object.fromEntries(SHARED.map(k => [k, s[k]])) });
      carry(enter(got), got.kept);
      show("code", got.recovery);
    },
    async reset(f) { const got = await call("/reset", f); enter(got); show("code", got.recovery); },
    async recovery(f) { show("code", (await call("/recovery", f)).recovery); },
    async link(f) {
      const { save } = await call("/link", { code: codeOf(f.link) });
      store.drop(SAVE_KEY);
      enter({ ...ACCOUNT, save });
      window.location.reload();
    },
    async widget(f, form) {
      const [loader, { token }] = await Promise.all([fetch("widget-scriptable/loader.js").then(r => (r.ok ? r.text() : refuse("offline")), () => refuse("offline")), call("/widget", {})]);
      form.innerHTML = `<label>Mã tiện ích<textarea readonly rows="4" data-code></textarea></label><button type="button" class="strong" data-copy>Chép mã</button>`;
      form.querySelector("textarea").value = loader.replace("__KEY__", () => token).replace("__SITE__", () => new URL("./", window.location.href).href);
    },
    async out() {
      if (!(await flush())) refuse("unsent");
      await call("/out", {});
      store.drop(SAVE_KEY);   // máy dùng chung: người sau không thấy tiến độ này
      leave();
    },
    async delete(f) { await call("/delete", f); store.drop(SAVE_KEY); leave(); },
  };
  sheet.addEventListener("submit", async e => {
    e.preventDefault();
    const form = e.target, button = form.querySelector("button"), error = form.querySelector(".error"), fields = Object.fromEntries(new FormData(form));
    if (fields.name !== undefined) fields.name = fields.name.trim().toLowerCase();
    error.textContent = "";
    if (fields.name !== undefined && !/^[a-z0-9_]{3,20}$/.test(fields.name)) { error.textContent = ERRORS.name; return; }
    button.disabled = true;
    try { await DO[form.dataset.do](fields, form); } catch (err) {
      if (!err.why) console.error(err);
      error.textContent = ERRORS[err.why] ?? "Có lỗi, thử lại sau.";
    }
    button.disabled = false;
  });
  sheet.addEventListener("click", async e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.view) show(b.dataset.view);
    if ("close" in b.dataset) sheet.close();
    if ("reload" in b.dataset) window.location.reload();
    if ("copy" in b.dataset) {
      try { await navigator.clipboard.writeText(b.parentElement.querySelector("[data-code]")?.value ?? sheet.querySelector("output").textContent); b.textContent = "Đã chép"; } catch { b.textContent = "Không chép được, hãy chọn và chép tay"; }
    }
  });
  sheet.addEventListener("cancel", e => { if (sheet.dataset.view === "code") e.preventDefault(); });   // đừng lỡ tay đóng khi chưa lưu mã
  sheet.addEventListener("close", () => store.drop(WELCOME_KEY));

  bar.textContent = ACCOUNT ? ACCOUNT.name : "Đăng nhập";
  bar.onclick = () => show(ACCOUNT ? "me" : "in");
  addEventListener("storage", e => { if (e.key === ACCOUNT_KEY && !moving) window.location.reload(); });

  async function check() {   // bị đăng xuất từ máy khác, hoặc tài khoản vừa nối sang ô lưu khác
    if (!ACCOUNT || moving) return;
    try {
      const got = await call("", undefined, "GET");
      if (got.save !== ACCOUNT.save && !moving) { enter({ ...ACCOUNT, save: got.save }); window.location.reload(); }
    } catch (err) { if (err.why === "signed out" && !moving) leave("Phiên đăng nhập đã hết, hãy đăng nhập lại."); }
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });

  globalThis.openAccount = () => {   // app.js gọi khi đã có trạng thái
    if (store.get(WELCOME_KEY) && !ACCOUNT) {
      show("in");
      let note = null;
      try { note = sessionStorage.getItem(WELCOME_KEY); sessionStorage.removeItem(WELCOME_KEY); } catch {}
      if (note) sheet.querySelector(".error").textContent = note;
    }
    if (OFFERED_LINK) {
      show("me");
      sheet.querySelector("[data-link]").open = true;
      sheet.querySelector("[name=link]").value = OFFERED_LINK;
    }
    if (ACCOUNT) keep();
    check();
  };
}
