# Thú cưng từ vựng

1. `widget-vocab/`: widget cho iPhone (chạy trong ứng dụng Claude). `widget.js` có thú cưng và toàn bộ luật chơi. `words.txt` là kho 10.000 từ: 1.000 từ công việc, rồi 9.000 từ thông dụng xếp từ hay gặp đến ít gặp. Từ mới được đưa ra theo tỷ lệ 3 từ thông dụng, 1 từ công việc.
   1. Mỗi dòng: `từ|phiên âm|nghĩa|nhóm`. Tiến độ của người học lưu theo số thứ tự dòng, nên chỉ sửa tại chỗ, không đổi thứ tự hay xóa dòng.
   2. Bản web tải cả kho (`web/words.js`). Widget tải từ trang GitHub Pages và giữ sẵn khoảng 1.100 từ, nên phải gộp thay đổi vào trang trước khi đưa widget lên.
   3. Danh sách từ chọn theo tần suất của [wordfreq](https://github.com/rspeer/wordfreq) và [FrequencyWords](https://github.com/hermitdave/FrequencyWords) (CC BY-SA 4.0). Phiên âm từ [CMUdict](https://github.com/cmusphinx/cmudict). Nghĩa tiếng Việt do Claude viết.
2. `index.html` và `web/`: bản web. Trang chạy đúng tệp `widget-vocab/widget.js`, nên sửa luật chơi hoặc từ vựng một lần là đổi cả hai nơi.
   1. `web/nodes.js` vẽ các khối của widget bằng HTML.
   2. `web/app.js` giữ tiến độ trong trình duyệt và xử lý khi chạm.
   3. `web/icons.js` là biểu tượng Phosphor.
   4. `web/speak.js` đọc từ bằng giọng Anh Mỹ có sẵn trong máy. `say.html` là trang nghe phát âm mà widget iPhone mở, vì widget iOS không phát được tiếng. Chế độ tự đọc: trên bản web, đọc mỗi khi từ đổi; ở `say.html`, đọc lần lượt các từ đang học.
   5. `web/quiz.js` thêm các kiểu câu hỏi chỉ bản web có: nghe rồi chọn nghĩa, xem nghĩa rồi chọn từ, xem nghĩa rồi gõ từ. `web/goal.js` là nút và màn hình mục tiêu ngày. `web/list.js` là màn hình "Từ của tôi".
   6. `web/account.js` là phần đăng nhập, `web/link.js` nối trang với máy chủ.
3. `manifest.webmanifest`, `sw.js` và `web/icon-*.png` để cài trang web thành app và mở được khi mất mạng. Trên iPhone: mở trang bằng Safari, bấm Chia sẻ, chọn Thêm vào Màn hình chính. App trên màn hình chính không dùng chung dữ liệu với Safari, nên cần đăng nhập lại trong app.
4. `windows-app/`: ứng dụng Windows (Electron). Mở bản web trong cửa sổ riêng, nên dùng chung tài khoản và tự nhận bản mới khi trang được cập nhật. Chỉ cần đóng gói lại khi đổi chính thư mục này.
   1. Bấm nút đóng thì ứng dụng nằm ở khay hệ thống. Bấm chuột phải vào biểu tượng để chọn luôn nằm trên, mở cùng Windows hoặc thoát.
   2. Đóng gói: `npm install && npm run build` trong `windows-app/`, bộ cài nằm ở `dist/`. Trên Linux cần có Wine. Bộ cài chưa ký số, nên Windows sẽ hỏi lại khi cài.

Khi đổi tệp `.js`, `.css` hoặc `words.txt`, tăng số `?v=` trong `index.html`, `say.html` và `web/words.js`, để trình duyệt không dùng bản cũ.

Chạy thử: `python3 -m http.server`, rồi mở `http://localhost:8000`.

## Lịch ôn và mục tiêu

Luật nằm trong `widget.js`, dùng chung cho widget và bản web.

1. Trả lời đúng 2 lần thì thuộc, sau đó từ được hỏi lại sau 1, 3, 7, 16 và 35 ngày. Trả lời đúng khi đến hạn thì sang bước kế tiếp, sai thì học lại từ đầu. Qua hết các bước thì thôi hỏi.
2. Từ thuộc trước khi có lịch được chia ra ôn dần, mỗi ngày 20 từ.
3. Mục tiêu ngày đếm số từ vừa thuộc và số từ ôn đúng khi đến hạn, tính cả câu trả lời trên widget. Đạt mục tiêu thì nối chuỗi ngày.
4. Bản lưu có thêm các mục này. Máy chủ giữ nguyên mục mà bản app cũ không gửi lên, nên phải đưa `sync-server` lên trước khi gộp thay đổi vào trang, rồi mới đưa widget lên.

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
3. Widget: trong bản đưa lên iPhone, ghi địa chỉ vào hằng `SYNC` ở `widget.js`, và thêm tên máy chủ vào `hosts` ở `widget.json`.

Mỗi câu trả lời được gửi ngay. Khi mất mạng, việc đã làm nằm chờ và được ghép vào bản chung ở lần gửi sau. Widget tự nhận bản mới khoảng 30 phút một lần, hoặc khi chạm "Cho ăn".
