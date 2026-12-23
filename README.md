# Thú cưng từ vựng

1. `widget-vocab/`: widget cho iPhone (chạy trong ứng dụng Claude). `widget.js` có danh sách 1000 từ, thú cưng và toàn bộ luật chơi.
2. `index.html` và `web/`: bản web. Trang chạy đúng tệp `widget-vocab/widget.js`, nên sửa luật chơi hoặc từ vựng một lần là đổi cả hai nơi.
   1. `web/nodes.js` vẽ các khối của widget bằng HTML.
   2. `web/app.js` giữ tiến độ trong trình duyệt và xử lý khi chạm.
   3. `web/icons.js` là biểu tượng Phosphor.
   4. `web/speak.js` đọc từ bằng giọng Anh Mỹ có sẵn trong máy. `say.html` là trang nghe phát âm mà widget iPhone mở, vì widget iOS không phát được tiếng. Chế độ tự đọc: trên bản web, đọc mỗi khi từ đổi; ở `say.html`, đọc lần lượt các từ đang học.
   5. `web/account.js` là phần đăng nhập, `web/link.js` nối trang với máy chủ.
3. `manifest.webmanifest`, `sw.js` và `web/icon-*.png` để cài trang web thành app và mở được khi mất mạng. Trên iPhone: mở trang bằng Safari, bấm Chia sẻ, chọn Thêm vào Màn hình chính. App trên màn hình chính không dùng chung dữ liệu với Safari, nên cần đăng nhập lại trong app.
4. `widget-scriptable/`: tiện ích màn hình chính cho mọi tài khoản, chạy trong app Scriptable. Người dùng tạo mã trong mục tài khoản và dán vào Scriptable. `loader.js` là đoạn được dán, mỗi lần chạy nó tải `app.js` và `widget-vocab/widget.js` từ trang web, nên sửa ở đây là mọi người có bản mới. Khóa trong mã chỉ đọc và ghi tiến độ, không đổi được tài khoản.

Khi đổi tệp `.js` hoặc `.css`, tăng số `?v=` trong `index.html` và `say.html`, để trình duyệt không dùng bản cũ.

Chạy thử: `python3 -m http.server`, rồi mở `http://localhost:8000`.

## Tài khoản

1. Mỗi người tạo tên đăng nhập và mật khẩu, không cần email. Mỗi tài khoản có một ô lưu riêng trên máy chủ.
2. Khi tạo tài khoản, người dùng nhận mã khôi phục. Mất cả mật khẩu lẫn mã này thì không lấy lại được tài khoản.
3. Máy chủ chỉ giữ bản băm của mật khẩu (PBKDF2), mã khôi phục và khóa đăng nhập. Sai 10 lần thì tài khoản khóa đăng nhập 15 phút.
4. Tạo tài khoản trên máy đang mở bằng liên kết đồng bộ thì tài khoản nhận luôn ô lưu đó, nên widget vẫn đồng bộ.

Chạy thử: `npm run dev` trong `sync-server/`, rồi mở trang ở `http://localhost:8000`. Trang tự dùng máy chủ ở `http://localhost:8787`.

## Đồng bộ

`sync-server/` là máy chủ nhỏ trên Cloudflare Workers (Durable Objects), giữ một ô lưu cho mỗi mã đồng bộ. Địa chỉ ô lưu có dạng `https://<máy chủ>/s/<mã>`, mã dài 16 đến 64 ký tự `A-Z a-z 0-9 _ -`. Ai có địa chỉ đều đọc và ghi được, nên không đưa địa chỉ vào kho mã này.

1. Đưa máy chủ lên: trong Cloudflare, tạo Worker từ kho GitHub này với thư mục gốc `sync-server`, hoặc chạy `npm install && npx wrangler deploy` trong thư mục đó.
2. Bản web: mở trang một lần với `#sync=<địa chỉ ô lưu>`. Thêm `&known=<số từ>` để đặt số từ đã thuộc, chỉ có tác dụng khi ô lưu còn trống.
3. Widget: trong bản đưa lên iPhone, ghi địa chỉ vào hằng `SYNC` ở `widget.js`, và tên máy chủ vào `hosts` ở `widget.json`.

Mỗi câu trả lời được gửi ngay. Khi mất mạng, việc đã làm nằm chờ và được ghép vào bản chung ở lần gửi sau. Widget tự nhận bản mới khoảng 30 phút một lần, hoặc khi chạm "Cho ăn".
