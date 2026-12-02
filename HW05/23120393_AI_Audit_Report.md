# AI Audit Report — HW05 Performance Testing

## 1. Thông tin Sinh viên

| Mục | Giá trị |
|---|---|
| Họ tên sinh viên (in hoa): | LỤC HOÀNG TUẤN |
| MSSV: | 23120393 |
| Lớp / Khoá: | CQ2023/3 |
| Mã bài tập (ví dụ HW#00, HW#02): | HW#05 (HW05-AI – Performance Testing) |
| Ngày làm bài: | 29/11/2026 – 01/12/2026 |
| Công cụ AI đã dùng: | Google Antigravity (Gemini) |
| Công cụ AI đã dùng: | [X] Có  [ ] Không |

## 2. Nhật ký Audit chi tiết (23 lượt tương tác)

> Toàn bộ prompt và output AI dưới đây được trích nguyên văn khớp 100% với file `23120393_AI_Audit_Report.docx` và `23120393_AI_Audit_Report.pdf`.

### Artifact #1 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #1
Tool: Google Antigravity (Gemini)
Thời gian: 01:23:15 29/11/2026
Prompt:
""D:\HCM Ú\Năm 4\Testing\HW05\eshop-sut\backend\server.js" "D:\HCM Ú\Năm 4\Testing\HW05\eshop-sut\backend\database.js" của SUT. Liệt kê các endpoint, endpoint nào cần token, endpoint nào đọc/ghi SQLite.
Phân loại các endpoint vào 3 nhóm Auth-heavy / Read-heavy / Transactional theo đề bài.
Với flow 01→07 của tôi, kiểm tra: biến nào cần correlation, request nào phụ thuộc request trước, rủi ro gì khi chạy đồng thời nhiều VU (lockout, ghi đè cùng một dòng, DB reset).
01	POST /api/login → trích $.token, $.user.id
02	GET /api/users/me	
03	GET /api/categories	
04	GET /api/coupons	
05	GET /api/orders/my-orders	
06	PUT /api/users/me (ghi SQLite)	
07	POST /api/apply-coupon (nghiệp vụ)"
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #1)</strong></summary>

Dưới đây là phân tích chi tiết dựa trên mã nguồn thực tế trong [server.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js) và [database.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/database.js).

---

### 1. Danh sách toàn bộ Endpoint, yêu cầu Token và thao tác SQLite (31 endpoints)

Middleware xác thực `authenticateToken` ([server.js:100-110](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L100-L110)) kiểm tra header `Authorization: Bearer <token>` (thiếu token trả `401`, token sai trả `403`).

| # | Method & Endpoint | Cần Token? | Đọc / Ghi SQLite | Bảng tác động | Dòng code |
|---|---|---|---|---|---|
| 1 | `POST /api/register` | Không | **Ghi** (`INSERT`) | `users` | [L20-30](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L20-L30) |
| 2 | `POST /api/login` | Không | **Đọc + Ghi** (`SELECT`, `UPDATE`) | `users` | [L32-66](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L32-L66) |
| 3 | `POST /api/forgot-password` | Không | **Đọc + Ghi** (`SELECT`, `UPDATE`) | `users` | [L68-85](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L68-L85) |
| 4 | `POST /api/reset-password` | Không | **Ghi** (`UPDATE`) | `users` | [L87-98](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L87-L98) |
| 5 | `GET /api/users/me` | **Có** | **Đọc** (`SELECT`) | `users` | [L112-116](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L112-L116) |
| 6 | `PUT /api/users/me` | **Có** | **Ghi** (`UPDATE`) | `users` | [L118-135](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L118-L135) |
| 7 | `GET /api/products` | Không | **Đọc** (`SELECT`) | `products` | [L141-157](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L141-L157) |
| 8 | `GET /api/products/:id` | Không | **Đọc** (`SELECT`) | `products` | [L159-165](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L159-L165) |
| 9 | `POST /api/products` | Không | **Ghi** (`INSERT`) | `products` | [L167-177](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L167-L177) |
| 10 | `PUT /api/products/:id` | Không | **Ghi** (`UPDATE`) | `products` | [L179-189](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L179-L189) |
| 11 | `DELETE /api/products/:id` | Không | **Ghi** (`DELETE`) | `products` | [L191-196](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L191-L196) |
| 12 | `POST /api/admin/import-products` | **Có** | **Ghi** (`INSERT`) | `products` | [L199-241](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L199-L241) |
| 13 | `GET /api/categories` | Không | **Đọc** (`SELECT`) | `categories` | [L243-247](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L243-L247) |
| 14 | `POST /api/categories` | **Có** | **Ghi** (`INSERT`) | `categories` | [L249-255](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L249-L255) |
| 15 | `PUT /api/categories/:id` | **Có** | **Ghi** (`UPDATE`) | `categories` | [L257-267](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L257-L267) |
| 16 | `DELETE /api/categories/:id` | **Có** | **Ghi** (`DELETE`) | `categories` | [L269-278](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L269-L278) |
| 17 | `GET /api/cart` | **Có** | **Không** (RAM `userCarts`) | — | [L284-288](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L284-L288) |
| 18 | `POST /api/cart` | **Có** | **Không** (RAM `userCarts`) | — | [L290-295](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L290-L295) |
| 19 | `POST /api/checkout` | **Có** | **Ghi** (`INSERT`) | `orders` | [L297-309](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L297-L309) |
| 20 | `GET /api/orders/my-orders` | **Có** | **Đọc** (`SELECT`) | `orders` | [L311-319](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L311-L319) |
| 21 | `PUT /api/orders/:id/cancel` | **Có** | **Đọc + Ghi** (`SELECT`, `UPDATE`) | `orders` | [L321-342](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L321-L342) |
| 22 | `GET /api/orders/:id` | Không | **Đọc** (`SELECT`) | `orders` | [L344-349](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L344-L349) |
| 23 | `GET /api/coupons` | **Có** | **Đọc** (`SELECT`) | `coupons` | [L356-360](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L356-L360) |
| 24 | `POST /api/apply-coupon` | Không | **Đọc** (`SELECT`) | `coupons`, `coupon_usage` | [L363-441](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L363-L441) |
| 25 | `POST /api/coupon-usage` | **Có** | **Ghi** (`INSERT`) | `coupon_usage` | [L444-454](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L444-L454) |
| 26 | `POST /api/admin/coupons` | **Có** | **Ghi** (`INSERT`) | `coupons` | [L457-481](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L457-L481) |
| 27 | `DELETE /api/admin/coupons/:id` | **Có** | **Ghi** (`DELETE`) | `coupons` | [L483-488](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L483-L488) |
| 28 | `GET /api/admin/users` | **Có** | **Đọc** (`SELECT`) | `users` | [L494-502](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L494-L502) |
| 29 | `DELETE /api/admin/users/:id` | **Có** | **Ghi** (`DELETE`) | `users` | [L504-508](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L504-L508) |
| 30 | `GET /api/admin/orders` | **Có** | **Đọc** (`SELECT`) | `orders`, `users` | [L510-523](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L510-L523) |
| 31 | `PUT /api/admin/orders/:id/status` | **Có** | **Đọc + Ghi** (`SELECT`, `UPDATE`) | `orders` | [L525-568](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L525-L568) |

---

### 2. Phân loại vào 3 nhóm theo đề bài HW05

1. **Auth-heavy** (xác thực, tạo JWT, cơ chế khóa tài khoản / đặt lại mật khẩu):
   - `POST /api/login` *(có cơ chế account-lockout)*
   - `POST /api/register`
   - `POST /api/forgot-password`
   - `POST /api/reset-password`
2. **Read-heavy** (truy vấn dữ liệu, không làm thay đổi trạng thái DB):
   - Public: `GET /api/products`, `GET /api/products/:id`, `GET /api/categories`, `GET /api/orders/:id`
   - Cần token: `GET /api/users/me`, `GET /api/coupons`, `GET /api/orders/my-orders`, `GET /api/cart`, `GET /api/admin/users`, `GET /api/admin/orders`
3. **Transactional** (ghi DB / thay đổi trạng thái nghiệp vụ hoặc giỏ hàng):
   - User flow: `PUT /api/users/me` (cập nhật profile vào SQLite), `POST /api/cart` (thêm giỏ hàng trên RAM), `POST /api/apply-coupon` (xử lý nghiệp vụ tính giảm giá & kiểm tra `coupon_usage`), `POST /api/checkout` (tạo đơn hàng), `POST /api/coupon-usage` (ghi nhận lượt dùng mã), `PUT /api/orders/:id/cancel` (hủy đơn).
   - Admin / CRUD: `POST/PUT/DELETE /api/products`, `POST /api/admin/import-products`, `POST/PUT/DELETE /api/categories`, `POST/DELETE /api/admin/coupons`, `DELETE /api/admin/users/:id`, `PUT /api/admin/orders/:id/status`.

*(Áp dụng vào flow 01→07 của bạn: **01** thuộc Auth-heavy; **02, 03, 04, 05** thuộc Read-heavy; **06, 07** thuộc Transactional — trong đó 06 ghi SQLite trực tiếp, 07 xử lý nghiệp vụ coupon).*

---

### 3. Kiểm tra Flow 01 → 07

#### A. Correlation & Phụ thuộc giữa các Request

| Bước | Request | Phụ thuộc bước trước? | Biến cần Correlation |
|---|---|---|---|
| **01** | `POST /api/login` | Không (nhận `email`, `password` từ CSV) | Trích `$.token` và `$.user.id` (có thể trích thêm `$.user.name` nếu bước 06 muốn giữ nguyên tên) |
| **02** | `GET /api/users/me` | **Phụ thuộc 01** | Dùng header `Authorization: Bearer ${token}` |
| **03** | `GET /api/categories` | **Độc lập** | Không cần token hay biến từ bước trước |
| **04** | `GET /api/coupons` | **Phụ thuộc 01** *(code có `authenticateToken` ở [L356](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L356), khác với comment `public`)* | Dùng header `Authorization: Bearer ${token}`. Có thể trích thêm `code` (lọc mã còn hạn, tránh `EXPIRED`) nếu không truyền `code` từ CSV |
| **05** | `GET /api/orders/my-orders` | **Phụ thuộc 01** | Dùng header `Authorization: Bearer ${token}` (server lấy `req.user.id` từ JWT) |
| **06** | `PUT /api/users/me` | **Phụ thuộc 01** | Dùng header `Authorization: Bearer ${token}`. Body `{ name, shipping_address, phone }` — nếu thiếu field nào, SQLite sẽ ghi `NULL` vào cột đó |
| **07** | `POST /api/apply-coupon` | **Phụ thuộc 01** *(nếu truyền `user_id`)*; **có thể phụ thuộc 04** *(nếu lấy `code` động)* | Không cần token, nhưng body `{ code, total_amount, user_id }` nên truyền `user_id = ${userId}` (từ `$.user.id` ở bước 01) để kích hoạt nhánh kiểm tra `coupon_usage` ([L386-415](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L386-L415)) |

---

#### B. Rủi ro khi chạy đồng thời nhiều VU

1. **Rủi ro Account Lockout (ở Bước 01 → làm sập dây chuyền Bước 02, 04, 05, 06):**
   - Trong [server.js:54-62](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L54-L62), mỗi lần sai mật khẩu, server tăng `login_attempts = user.login_attempts + 2` (tăng **+2** chứ không phải +1) và khóa khi `newAttempts >= 3` trong **3 phút** (`Date.now() + 180000`). Nghĩa là chỉ cần **2 lần sai** là khóa ngay lập tức.
   - Nếu nhiều VU dùng **chung 1 tài khoản** (ví dụ `test@eshop.com`) và có dòng CSV sai mật khẩu (hoặc test Stress/Spike tạo lỗi), toàn bộ VU dùng chung tài khoản đó sẽ bị `403 Tài khoản đã bị khóa` ở Bước 01, khiến Bước 02, 04, 05, 06 lỗi `401` hàng loạt.
   - **Khuyến nghị:** Chuẩn bị CSV nhiều tài khoản riêng biệt (mỗi VU một user hoặc đăng ký trước qua `POST /api/register`), và reset `login_attempts = 0, locked_until = NULL` giữa các lần chạy Load/Stress/Spike.

2. **Rủi ro ghi đè cùng một dòng & SQLite Lock (ở Bước 01 và Bước 06):**
   - **Ghi đè dữ liệu (Race condition):** Nếu nhiều VU dùng chung 1 `user_id`, tất cả sẽ `UPDATE users ... WHERE id = ?` cùng một dòng ở cả Bước 01 (`login_attempts = 0`) và Bước 06 (`name, shipping_address, phone`). Lưu ý thêm: `PUT /api/users/me` ([L124-127](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L124-L127)) cho phép sửa cả `role` nếu payload có field `role`.
   - **SQLite Write Lock (`SQLITE_BUSY`):** [database.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/database.js) không bật `PRAGMA journal_mode=WAL;`. Khi nhiều VU cùng chạy Bước 01 và Bước 06 đồng thời, SQLite chỉ cho 1 tiến trình ghi tại một thời điểm, dễ phát sinh `500 SQLITE_BUSY: database is locked` hoặc tăng vọt thời gian phản hồi p95/p99 khi tải cao.

3. **Rủi ro DB Reset ([database.js:13-20, 117](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/database.js#L13-L20)):**
   - `initDatabase()` tự động chạy ngay khi server khởi động và thực hiện `DROP TABLE IF EXISTS` toàn bộ 6 bảng rồi seed lại dữ liệu mặc định (chỉ có 2 user: `admin@eshop.com` và `test@eshop.com`, bảng `orders` và `coupon_usage` rỗng).
   - **Hai mặt rủi ro:**
     - Nếu backend bị crash hoặc tự restart giữa lúc chạy Stress/Spike, toàn bộ user bạn tạo thêm cho CSV và dữ liệu test bị **xóa sạch**, các VU đang chạy sẽ lỗi `401` hàng loạt.
     - Ngược lại, nếu không restart server giữa các scenario (Load → Stress → Spike), trạng thái `locked_until`, `login_attempts`, hoặc dữ liệu profile bị sửa từ lần chạy trước sẽ **tồn đọng** sang lần chạy sau.

4. **Lưu ý nhỏ về dữ liệu & nghiệp vụ trong flow của bạn:**
   - Bảng `orders` mặc định rỗng trong `database.js`, nên Bước 05 (`GET /api/orders/my-orders`) sẽ luôn trả về `[]` nếu user chưa từng `POST /api/checkout`.
   - Ở Bước 07 (`POST /api/apply-coupon`): endpoint này **chỉ đọc** `coupons`/`coupon_usage`, không ghi DB; đồng thời trong code SUT có sẵn bug tính giảm giá theo `%` (`total_amount * (1 - coupon.discount_value)` ở [L400](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L400)) và điều kiện `total_amount > coupon.min_order_amount` ([L379](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L379), dấu `>` thay vì `>=`), nên khi viết assertion trong JMeter/k6 cần chú ý không assert giá trị `final_amount` âm nếu test với mã `SAVE10`.

[Bằng chứng đối chiếu: Đối chiếu mã nguồn: eshop-sut/backend/server.js, database.js]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Khi đọc lại server.js, em thấy AI liệt kê đủ 31 API nhưng nhầm 3 chỗ: GET /api/users/me có qua bước xác thực token nên thuộc nhóm Auth-heavy; hàm authenticateToken chỉ kiểm tra chữ ký JWT (stateless theo RFC 7519) chứ không truy vấn lại bảng users nên xóa DB không tự làm token cũ bị lỗi 401/403; và ở mã SAVE10 với đơn 400.000đ, công thức sai làm tiền giảm bị âm -3.600.000 khiến thành tiền vọt lên 4.000.000 chứ không phải thành tiền âm.
- **5. Bản sinh viên sửa:** Sang lượt #2, em chuyển GET /api/users/me về nhóm Auth-heavy, làm rõ lại hành vi middleware JWT khi reset DB và chỉnh lại con số thực tế của lỗi SAVE10 (discount_amount = -3.600.000, final_amount = 4.000.000).

---

### Artifact #2 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #2
Tool: Google Antigravity (Gemini)
Thời gian: 22:21:04 29/11/2026
Prompt:
"GET /api/users/me thuộc Auth-heavy mới đúng chứ ?
Restart xóa DB nhưng JWT cũ có còn dùng được không?  Kiểm tra lại middleware thử ?
Với SAVE10, tôi tính thử tổng tiền 400000 thì discount âm,  còn final_amount tăng lên 4000000 chứ không phải âm kiểm tra lại cái này ?
Đối chiếu code rồi soạn lại những phần trên giúp tôi.
Chưa cần viết seed hay JMeter."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #2)</strong></summary>

Bạn kiểm tra rất chuẩn — cả 3 điểm bạn nêu đều chỉ ra đúng chỗ cần chỉnh lại khi đối chiếu trực tiếp với code trong [server.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js) và [database.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/database.js). Dưới đây là phần đối chiếu và soạn lại các mục liên quan:

---

### 1. Phân loại `GET /api/users/me` vào nhóm **Auth-heavy**

Đồng ý với bạn: xếp `GET /api/users/me` vào nhóm **Auth-heavy** (cùng với `POST /api/login`) là hợp lý hơn trong bối cảnh đề bài và cấu trúc code của SUT:
- Trong [server.js:16-135](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L16-L135), `GET /api/users/me` nằm trực tiếp trong khối `// AUTHENTICATION APIS` (thuộc Pool A / FR-04 trong đề bài).
- Request này bắt buộc đi qua middleware `authenticateToken` để giải mã và xác thực JWT (`jwt.verify`) trước khi truy vấn `SELECT * FROM users WHERE id = ?`.
- **Điểm cần lưu ý khi giải thích trong báo cáo:** Dù xếp cùng nhóm Auth-heavy với `POST /api/login`, hai endpoint này khác nhau về tác động lên DB — `POST /api/login` có ghi `login_attempts` / `locked_until` và kích hoạt lockout, còn `GET /api/users/me` chỉ verify JWT (stateless) và `SELECT` theo `id`.

*(Phân loại lại cho flow 01→07 của bạn: **Auth-heavy**: `01`, `02`; **Read-heavy**: `03`, `04`, `05`; **Transactional**: `06`, `07`.)*

---

### 2. Restart xóa DB nhưng JWT cũ có còn dùng được không?

**Có — JWT cũ vẫn vượt qua `authenticateToken` bình thường sau khi server restart và xóa DB.**

Đối chiếu code:
- `SECRET_KEY` được hardcode cố định trong [server.js:9](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L9):
  ```js
  const SECRET_KEY = "super_secret_key_that_should_not_be_here";
  ```
- `POST /api/login` ([server.js:51](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L51)) ký token không đặt `expiresIn`:
  ```js
  const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY);
  ```
- `authenticateToken` ([server.js:100-110](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L100-L110)) chỉ gọi `jwt.verify(token, SECRET_KEY, ...)` — **hoàn toàn stateless, không truy vấn SQLite** để kiểm tra `user.id` có còn tồn tại trong bảng `users` hay không.

**Hệ quả thực tế nếu server restart (và `initDatabase()` chạy `DROP TABLE`) giữa lúc chạy test:**
- **Không hề trả về `401`/`403` cho các VU đã giữ JWT cũ:**
  - Với user seed sẵn (`admin@eshop.com` `id=1`, `test@eshop.com` `id=2`): DB mới vẫn seed lại đúng `id=1` và `id=2`, nên JWT cũ hoạt động bình thường như chưa từng restart.
  - Với user tự đăng ký thêm trước đó (`id >= 3`): `authenticateToken` vẫn cho qua (`next()`), dẫn đến lỗi âm thầm (silent anomaly):
    - `GET /api/users/me` ([L112-116](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L112-L116)): `user` là `undefined`, trả `200 OK` với body rỗng.
    - `PUT /api/users/me` ([L118-135](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L118-L135)): `UPDATE` không trúng dòng nào (`changes === 0`) nhưng vẫn trả `200 OK { message: "Profile updated" }`.
    - `GET /api/orders/my-orders` ([L311-319](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L311-L319)): trả `200 OK` với `[]`.
- Lỗi `401` sau khi DB reset chỉ xảy ra ở **Bước 01 (`POST /api/login`)** đối với các VU mới bắt đầu iteration dùng tài khoản tự đăng ký (vì tài khoản đó đã bị xóa khỏi bảng `users`).

---

### 3. Kiểm tra lại công thức `SAVE10` với `total_amount = 400000`

Bạn tính hoàn toàn chính xác — tôi đã nhầm ở câu trả lời trước khi nói `final_amount` âm.

Đối chiếu code:
- Trong [database.js:107](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/database.js#L107):
  `SAVE10` có `type = 'percent'`, `discount_value = 10`, `min_order_amount = 300000`.
- Trong [server.js:398-406](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L398-L406) (và lặp lại ở [L418-425](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L418-L425)):
  ```js
  if (coupon.type === "percent") {
    discount_amount = Math.floor(
      total_amount * (1 - coupon.discount_value),
    );
  }
  ...
  const final_amount = total_amount - discount_amount;
  ```
- Thay `total_amount = 400000` và `coupon.discount_value = 10`:
  - `discount_amount = Math.floor(400000 * (1 - 10)) = -3,600,000` (**số âm**)
  - `final_amount = 400000 - (-3600000) = 4,000,000` (**tăng lên gấp 10 lần**, tức `total_amount * discount_value`, chứ không phải âm)

**Lưu ý khi viết assertion cho Bước 07 (`POST /api/apply-coupon`):**
- Không assert `discount_amount > 0` hay `final_amount < total_amount` nếu bạn test với mã `type = 'percent'` như `SAVE10` (nếu không muốn assertion fail vì bug có sẵn của SUT; ngược lại, đây là một bug thực tế rất tốt để log lên GitHub Issues theo yêu cầu Task 1 — Report issues của HW05).
- Có thể dùng `BIGBUY` hoặc `VIP100` (`type = 'fixed'`) nếu muốn `discount_amount > 0` và `final_amount < total_amount` đúng với nghiệp vụ bình thường.

[Bằng chứng đối chiếu: Đối chiếu mã nguồn: server.js (L9, L51, L100-110, L398-406)]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Ba điểm nhầm ở lượt đầu đã được chỉnh đúng, nhưng cuối câu trả lời AI lại gợi ý bỏ bớt hoặc nới lỏng assertion ở bước áp mã giảm giá để lúc chạy tải không bị báo lỗi. Theo nguyên lý kiểm thử (ISTQB FL §1.1), kiểm thử là để phát hiện lỗi chứ không phải sửa kỳ vọng theo code sai cho bài chạy xanh hết.
- **5. Bản sinh viên sửa:** Ở lượt #3, em giữ nguyên assertion theo đúng nghiệp vụ: mã SAVE10 trên đơn 400.000đ phải giảm 40.000đ và còn 360.000đ; khi hệ thống tính sai thì vẫn để test báo fail rồi phân loại riêng lúc đọc log.

---

### Artifact #3 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #3
Tool: Google Antigravity (Gemini)
Thời gian: 22:54:14 29/11/2026
Prompt:
"Ổn rồi riêng phần coupon thì giữ assertion theo nghiệp vụ đúng, có bug thì để test fail và ghi nhận, không bỏ assertion để pass. Chưa sửa code SUT
Dựa trên server.js và database.js, thiết kế dữ liệu test gồm:
- 2000 user chạy tải và tài khoản riêng để test lockout. Mỗi tài khoản khoảng 5-6 order.
-50 category, với khoảng 100 coupon, coupon_usage để kiểm tra trường hợp hết lượt dùng.
Đề xuất cách tạo dữ liệu qua API, thứ tự thực hiện, cấu trúc users.csv và coupons.csv để chạy flow 1-7.
Nêu cách kiểm tra dữ liệu sau seed và xử lý khi chạy lại.
Đưa thiết kế để tôi xem thử ?"
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #3)</strong></summary>

Dưới đây là bản thiết kế dữ liệu test, quy trình seed qua API, cấu trúc CSV và cách kiểm tra/xử lý khi chạy lại dựa trên đúng hành vi của [server.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js) và [database.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/database.js).

---

### 1. Quy mô & Phân bổ dữ liệu (tính cả dữ liệu seed mặc định)

Khi `server.js` khởi động, `initDatabase()` đã tạo sẵn: **2 users** (`admin@eshop.com`, `test@eshop.com`), **3 categories**, **4 coupons** (`SAVE10`, `BIGBUY`, `VIP100`, `EXPIRED`), **0 orders**, **0 coupon_usage**.

| Đối tượng | Mặc định | Tạo thêm qua API | Tổng sau seed | Ghi chú thiết kế |
|---|---|---|---|---|
| **Categories** | 3 | **47** | **50** | Đặt tên `Category 04` → `Category 50`. |
| **Coupons** | 4 | **96** | **100** | Xem phân bổ nhóm bên dưới (`code` có ràng buộc `UNIQUE`). |
| **Users (chạy tải)** | 1 (`test`) | **2000** | **2001** (+1 admin) | `load_0001@eshop.com` → `load_2000@eshop.com` (mật khẩu chung, vd `Pass1234!`). |
| **Users (test lockout)** | 0 | **10** (tách riêng) | **10** | `lock_001@eshop.com` → `lock_010@eshop.com` để test `403` mà không làm ảnh hưởng 2000 user chạy tải. |
| **Orders** | 0 | **5–6 / user** | **~11,000** | Tạo cho 2000 user chạy tải (5–6 đơn/user) để Bước 05 `GET /api/orders/my-orders` có dữ liệu thật. |
| **Coupon Usage** | 0 | **2000+** | **~2,000+** | Gán sẵn lượt dùng cho nhóm coupon "hết lượt" trên từng user để Bước 07 kiểm chứng được case `400` đạt giới hạn. |

#### Phân bổ 100 Coupons (4 có sẵn + 96 tạo mới)
- **4 mã mặc định:** `SAVE10` (`percent`, 10, min `300000`), `BIGBUY` (`fixed`, 50000, min `500000`), `VIP100` (`fixed`, 100000, min `300000`, max 2), `EXPIRED` (hết hạn `2020-01-01`).
- **Nhóm `fixed` còn hiệu lực (~66 mã):** `FIX_001` → `FIX_066`, `expired_at = "2099-12-31"`, `min_order_amount` từ `100000`–`500000`, `max_uses_per_user = 5` (còn lượt dùng).
- **Nhóm `percent` còn hiệu lực (~15 mã):** `PCT_001` → `PCT_015`, `discount_value` từ `5`–`25`, `expired_at = "2099-12-31"`. *(Dùng để ghi nhận bug tính sai `%` khi assert theo nghiệp vụ đúng).*
- **Nhóm "hết lượt dùng" (~10 mã):** `EXHAUST_01` → `EXHAUST_10`, `type = 'fixed'`, `max_uses_per_user = 1`. Khi seed sẽ chèn sẵn 1 dòng vào `coupon_usage` cho mỗi user (ví dụ ít nhất `EXHAUST_01` được gán cho toàn bộ 2000 user để bất kỳ VU nào bốc trúng đều gặp `400`).
- **Nhóm hết hạn (~5 mã):** `EXP_001` → `EXP_005`, `expired_at = "2020-01-01"`.

---

### 2. Thứ tự tạo dữ liệu qua API

Vì `database.js` không có `UNIQUE` cho `users.email` nhưng có `UNIQUE` cho `coupons.code`, cần chạy seed trên DB sạch theo đúng thứ tự phụ thuộc sau:

1. **Bước 1 — Đăng nhập Admin:**
   - `POST /api/login` (`admin@eshop.com` / `Admin123!`) → lấy `adminToken`.
2. **Bước 2 — Tạo 47 Categories:**
   - `POST /api/categories` (Header `Authorization: Bearer <adminToken>`, Body `{ "name": "Category XX" }`).
3. **Bước 3 — Tạo 96 Coupons:**
   - `POST /api/admin/coupons` (Header `Authorization: Bearer <adminToken>`, Body `{ code, type, discount_value, min_order_amount, expired_at, max_uses_per_user }`) → lưu lại `id` trả về (đặc biệt là `id` của nhóm `EXHAUST_*`).
4. **Bước 4 — Tạo 2000 User chạy tải + 10 User lockout:**
   - `POST /api/register` (`{ name, email, password }`) → lưu `id` trả về.
   - Ghi ngay dòng tương ứng ra file `users.csv` (và `lockout_users.csv`).
5. **Bước 5 — Đăng nhập từng User tải để tạo Orders & Coupon Usage:**
   - Lý do bắt buộc dùng token của từng user: cả `POST /api/checkout` và `POST /api/coupon-usage` đều lấy `req.user.id` từ JWT, không nhận `user_id` từ body.
   - Với mỗi user trong 2000 user:
     1. `POST /api/login` → lấy `userToken`.
     2. Gọi `POST /api/checkout` **5–6 lần** (Header `Bearer <userToken>`, Body `{ total_amount, shipping_address }`).
     3. Gọi `POST /api/coupon-usage` (Header `Bearer <userToken>`, Body `{ coupon_id: <id của EXHAUST_01> }`) để đánh dấu user này đã dùng hết lượt mã `EXHAUST_01`.

> **Lưu ý hiệu năng khi seed:** Tổng lượng request ở Bước 4–5 khoảng ~16,000–18,000 requests. Vì SQLite trong `database.js` chưa bật WAL, script seed nên chạy tuần tự hoặc giới hạn concurrency thấp (khoảng 5–10 luồng) để tránh `SQLITE_BUSY` ngay trong lúc tạo dữ liệu.

---

### 3. Cấu trúc `users.csv` và `coupons.csv` cho Flow 01 → 07

#### A. `users.csv` (2000 dòng cho Thread Group chính)
Dùng cho Bước `01` (login) và Bước `06` (`PUT /api/users/me` — truyền đủ 3 field để không bị ghi đè `NULL`):
```csv
email,password,name,shipping_address,phone
load_0001@eshop.com,Pass1234!,Load User 0001,123 Nguyen Van Cu Q5,0901000001
load_0002@eshop.com,Pass1234!,Load User 0002,124 Nguyen Van Cu Q5,0901000002
```
*(Tách riêng `lockout_users.csv` gồm 10 tài khoản `lock_001@eshop.com`..`lock_010@eshop.com` cho kịch bản/Thread Group test lockout để không làm hỏng luồng 01→07 của 2000 VU chính).*

#### B. `coupons.csv` (dùng cho Bước `07` — `POST /api/apply-coupon`)
Lưu ý: `user_id` không nằm trong `coupons.csv` mà lấy động từ `$.user.id` đã correlate ở Bước `01`.
```csv
code,total_amount,expected_status,case_type
FIX_001,400000,200,valid_fixed
BIGBUY,600000,200,valid_fixed
SAVE10,400000,200,valid_percent
EXHAUST_01,400000,400,exhausted
EXPIRED,400000,400,expired
FIX_001,100000,400,below_min_amount
```
- **Cách assert theo nghiệp vụ đúng ở Bước 07:**
  - Nếu `expected_status == 200`: kiểm tra status `200`, `success == true`, `discount_amount > 0`, `final_amount < total_amount`, và `final_amount == total_amount - discount_amount`. *(Khi bốc trúng `SAVE10` hoặc `PCT_*`, test sẽ **fail** do bug `total_amount * (1 - discount_value)` của SUT — đúng chủ trương giữ assertion để ghi nhận lỗi).*
  - Nếu `expected_status == 400`: kiểm tra status `400` và có trường `error`.
- **Lưu ý nhỏ:** Trong `server.js`, `POST /api/apply-coupon` chỉ đọc `coupon_usage` chứ không tự ghi thêm dòng mới, nên 1 user gọi nhiều lần với mã `FIX_001` vẫn luôn còn lượt dùng trong suốt bài test.

---

### 4. Kiểm tra dữ liệu sau seed & Xử lý khi chạy lại

#### Kiểm tra sau seed (qua API với `adminToken` và 1 user mẫu)
1. `GET /api/categories` → xác nhận đủ `50` phần tử.
2. `GET /api/coupons` → xác nhận đủ `100` phần tử.
3. `GET /api/admin/users` → xác nhận đủ `2012` phần tử (2 mặc định + 2000 tải + 10 lockout).
4. `GET /api/admin/orders` → xác nhận tổng số đơn nằm trong khoảng `10,000 – 12,000`.
5. Gọi thử `GET /api/orders/my-orders` bằng token của `load_0001@eshop.com` → xác nhận trả về 5–6 đơn.
6. Gọi thử `POST /api/apply-coupon` với `{ code: "EXHAUST_01", total_amount: 400000, user_id: <id của load_0001> }` → xác nhận trả về `400` ("đã đạt giới hạn").

#### Xử lý khi chạy lại giữa các bài test (Load → Stress → Spike → Soak)
- **Điểm đặc biệt của SUT:** Hàm `initDatabase()` trong [database.js:117](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/database.js#L117) tự động `DROP TABLE` toàn bộ mỗi khi `node server.js` khởi động lại. Vì vậy **không thể** copy file `database.sqlite` dự phòng rồi restart server để dùng lại (vì khi start lên code sẽ xóa sạch file đó).
- **Quy trình chuẩn khi chạy lại (không sửa code SUT):**
  1. **Muốn reset sạch toàn bộ trạng thái (khuyên dùng giữa Load / Stress / Spike):** Tắt và bật lại `node server.js` (DB tự xóa sạch về mặc định) → chạy lại script seed API.
  2. **Chỉ muốn mở khóa lockout giữa các lần chạy (không restart server):** Chờ hết 3 phút (`180000ms`), hoặc chạy 1 lệnh SQL trực tiếp vào `database.sqlite` (`UPDATE users SET login_attempts = 0, locked_until = NULL`) khi server vẫn đang chạy, rồi ghi nhận thao tác reset này vào báo cáo theo đúng yêu cầu đề bài.

Bạn xem thiết kế này đã khớp với kịch bản bạn định làm chưa? Nếu cần chỉnh tỷ lệ các loại coupon hoặc số lượng user lockout thì báo tôi điều chỉnh trước khi viết script.

[Bằng chứng đối chiếu: Bản nháp thiết kế dữ liệu seed & CSV]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Thứ tự tạo dữ liệu qua API đã tính đến bước lấy JWT của từng user, nhưng bảng coupons.csv mới có mã với tổng tiền mà chưa có cột kết quả mong đợi cụ thể, đồng thời thiếu ca nằm ngay tại biên tối thiểu 300.000đ theo kỹ thuật phân tích giá trị biên (ISTQB FL §4.2.2).
- **5. Bản sinh viên sửa:** Sang lượt #4, em bổ sung đầy đủ điều kiện cho từng nhóm mã giảm giá trong CSV: ca hợp lệ phải đủ tiền, còn hạn và còn lượt; ca hết lượt gắn đúng user đã dùng hết mã; ca dưới ngưỡng nhỏ hơn hẳn min_order_amount và thêm các cột giá trị kỳ vọng.

---

### Artifact #4 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #4
Tool: Google Antigravity (Gemini)
Thời gian: 23:07:36 29/11/2026
Prompt:
"Trước khi viết script, làm rõ thông số các coupon trong CSV
để expected status có căn cứ:
- Ca hợp lệ phải đủ tiền, còn hạn và còn lượt.
- Ca hết lượt phải gắn đúng user đã seed coupon_usage.
- Ca dưới mức tối thiểu phải thực sự nhỏ hơn ngưỡng.
- Với SAVE10, giữ kết quả mong đợi theo nghiệp vụ đúng
  để phát hiện bug, không sửa expected theo code đang sai.

Sau đó viết seed.js và xuất CSV phục vụ flow 1–7 theo thiết kế đó. Tách user lockout khỏi user tải.
Không sửa code SUT.
Kèm cách chạy, cách xử lý nếu seed lỗi hoặc chạy lại và tóm tắt số lượng thực tế đã tạo để tôi kiểm tra.
Chưa viết JMeter"
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #4)</strong></summary>

Đã hoàn tất việc làm rõ thông số coupon, viết [seed.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/scripts/seed.js), chạy thử nghiệm để kiểm chứng và xuất đầy đủ CSV tại thư mục `data/`. Không sửa bất kỳ dòng code nào của SUT.

---

### 1. Căn cứ thông số các coupon trong [coupons.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/coupons.csv)

Trong [server.js:363-441](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L363-L441), `POST /api/apply-coupon` kiểm tra theo thứ tự:
1. `is_active = 1` → không có trả `404`
2. `total_amount > coupon.min_order_amount` *(dấu `>`, không phải `>=`)* → sai trả `400`
3. `expired_at >= now` → hết hạn trả `400`
4. `usage_count < max_uses_per_user` (theo `coupon_id` + `user_id`) → đạt giới hạn trả `400`

Dựa trên thứ tự kiểm tra này, các dòng trong [coupons.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/coupons.csv) được thiết kế có căn cứ như sau:

| `code` | Thông số coupon trong DB | `total_amount` | `expected_status` | `expected_discount` | `expected_final` | Căn cứ (`case_type`) |
|---|---|---|---|---|---|---|
| `FIX_001`..`003` | `fixed`, giảm `50,000`, min `200,000`, hạn `2099-12-31`, max `5` | `400000` | `200` | `50000` | `350000` | Hợp lệ (`valid_fixed`): `400k > 200k`, còn hạn, 0 lượt dùng |
| `BIGBUY` | `fixed`, giảm `50,000`, min `500,000`, hạn `2099-12-31`, max `1` | `600000` | `200` | `50000` | `550000` | Hợp lệ (`valid_fixed`): `600k > 500k`, còn hạn, 0 lượt dùng |
| `SAVE10` | `percent`, `10`, min `300,000`, hạn `2099-12-31`, max `1` | `400000` | `200` | `40000` | `360000` | Hợp lệ (`valid_percent`): **giữ đúng nghiệp vụ 10%** (`40k`, còn `360k`) để assertion bắt bug SUT (`-3,600,000` / `4,000,000`) |
| `PCT_001` | `percent`, `10`, min `300,000`, hạn `2099-12-31`, max `5` | `500000` | `200` | `50000` | `450000` | Hợp lệ (`valid_percent`): tương tự, giữ đúng nghiệp vụ 10% |
| `EXHAUST_01` | `fixed`, giảm `50,000`, min `200,000`, hạn `2099-12-31`, max `1` | `400000` | `400` | `0` | `400000` | Hết lượt (`exhausted`): đủ tiền (`400k > 200k`), còn hạn, nhưng **mỗi user trong `users.csv` đã được seed 1 dòng `coupon_usage`** |
| `EXPIRED` | `percent`, `20`, min `100,000`, hạn `2020-01-01`, max `1` | `400000` | `400` | `0` | `400000` | Hết hạn (`expired`): cố ý để `400k > 100k` để đi qua bước check min và chạm đúng nhánh check `expired_at` |
| `EXP_001` | `fixed`, giảm `30,000`, min `100,000`, hạn `2020-01-01`, max `1` | `400000` | `400` | `0` | `400000` | Hết hạn (`expired`): `400k > 100k` |
| `FIX_001` | `fixed`, min `200,000` | `150000` | `400` | `0` | `150000` | Dưới mức tối thiểu (`below_min_amount`): `150k < 200k` |
| `SAVE10` | `percent`, min `300,000` | `300000` | `400` | `0` | `300000` | Biên dưới tối thiểu (`below_min_amount_boundary`): code SUT dùng `total_amount > min_order_amount`, nên `300k == 300k` trả `400` |

---

### 2. Các file đã tạo

- Script seed: [seed.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/scripts/seed.js) (dùng `fetch` có sẵn của Node 24, không cần cài package ngoài).
- CSV user chạy tải (2000 dòng): [users.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/users.csv) (`load_0001@eshop.com` → `load_2000@eshop.com`, đủ `email,password,name,shipping_address,phone`).
- CSV user test lockout tách riêng (10 dòng): [lockout_users.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/lockout_users.csv) (`lock_001@eshop.com` → `lock_010@eshop.com`, kèm `correct_password` và `wrong_password`).
- CSV coupon (11 ca kiểm thử): [coupons.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/coupons.csv).

---

### 3. Tóm tắt số lượng thực tế đã tạo (qua lần chạy kiểm chứng)

Đã bật tạm `server.js` và chạy `node scripts/seed.js` (sau đó đã tắt server tạm để trả lại cổng `3000` cho bạn). Kết quả thực tế ghi nhận từ output của `seed.js`:

- **Thời gian chạy:** `38.5s` (`concurrency = 5`, không phát sinh lỗi)
- **Categories:** `50` (3 mặc định + 47 tạo mới)
- **Coupons:** `100` (4 mặc định + 66 `FIX_*` + 15 `PCT_*` + 10 `EXHAUST_*` + 5 `EXP_*`)
- **Users:** `2012` (2 mặc định + 2000 load users + 10 lockout users)
- **Orders:** `11000` (user lẻ 5 đơn, user chẵn 6 đơn)
- **Coupon usage:** `2000` dòng (gắn cho `EXHAUST_01` trên toàn bộ 2000 load users)
- **Kiểm tra chéo qua API:**
  - `GET /api/orders/my-orders` của `load_0001@eshop.com`: `5` orders
  - `POST /api/apply-coupon` với `EXHAUST_01` + `user_id` của `load_0001@eshop.com`: trả về `HTTP 400` (đúng kỳ vọng hết lượt)

---

### 4. Cách chạy & Xử lý khi lỗi hoặc chạy lại

#### Cách chạy chuẩn trước mỗi phiên test
1. Mở terminal 1, khởi động SUT:
   ```powershell
   node "D:\HCM Ú\Năm 4\Testing\HW05\eshop-sut\backend\server.js"
   ```
   *(Lưu ý: mỗi lần `server.js` khởi động, `initDatabase()` sẽ xóa sạch và tạo lại DB mặc định).*
2. Mở terminal 2, chạy seed:
   ```powershell
   node "D:\HCM Ú\Năm 4\Testing\HW05\scripts\seed.js"
   ```

#### Xử lý nếu seed lỗi hoặc cần chạy lại giữa các bài test (Load / Stress / Spike)
- **Nếu chạy `seed.js` báo lỗi `"Database is not clean"` hoặc trùng `coupons.code` (`UNIQUE constraint`):** DB đang còn dữ liệu từ lần seed trước. Chỉ cần **tắt (`Ctrl+C`) và bật lại `node server.js`**, rồi chạy lại `node scripts/seed.js`.
- **Nếu gặp `SQLITE_BUSY` khi seed trên máy chậm:** Giảm concurrency bằng biến môi trường:
  ```powershell
  $env:SEED_CONCURRENCY=2; node "D:\HCM Ú\Năm 4\Testing\HW05\scripts\seed.js"
  ```
- **Giữa các lần chạy Load → Stress → Spike:** Cách sạch và đồng nhất nhất là restart `server.js` và chạy lại `seed.js` (~38s) để đảm bảo không còn tồn đọng `login_attempts`, `locked_until` hay dữ liệu `PUT /api/users/me` từ lần chạy trước.

[Bằng chứng đối chiếu: Artifact sinh bản đầu: scripts/seed.js, data/users.csv, data/lockout_users.csv, data/coupons.csv]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Em kiểm tra script vừa sinh thì thấy ca biên SAVE10 300.000đ lại bị đặt kỳ vọng HTTP 400 theo dấu > đang viết thiếu trong code thay vì bám theo quy tắc đủ từ mức tối thiểu trở lên. Ngoài ra các ca lỗi 400 chưa đối chiếu nội dung thông báo lỗi, phần kiểm tra DB sạch chưa xét bảng category/coupon, và script vẫn cho retry lệnh POST dễ gây chèn trùng dữ liệu vì POST không idempotent (RFC 9110 §9.2.2).
- **5. Bản sinh viên sửa:** Ở lượt #5, em chỉnh lại kỳ vọng ca biên 300.000đ về HTTP 200 (giảm 30.000đ, còn 270.000đ) kèm ghi chú giả định >=, thêm cột expected_error_contains cho các ca 400, tắt retry đối với POST, kiểm tra đủ 4 bảng trước khi seed và cho script thoát mã lỗi 1 nếu bước verify lệch số lượng.

---

### Artifact #5 — Verdict: `VALID`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #5
Tool: Google Antigravity (Gemini)
Thời gian: 23:15:58 29/11/2026
Prompt:
"Sửa lại ca SAVE10 tổng 300000: đây là bằng ngưỡng, không phải dưới ngưỡng. Nếu nghiệp vụ cho áp dụng từ 300000 thì expected phải là 200, giảm 30000, còn 270000. Không lấy dấu > đang lỗi trong code làm kết quả đúng.
Nếu chưa có căn cứ nghiệp vụ thì ghi rõ giả định này? 
Các ca 400 chỉ trả error thì để trống expected_discount, expected_final và kiểm tra đúng nguyên nhân lỗi, không chỉ thấy 400 là coi như đạt.
Phần coupon_usage=2000 là đếm thực tế trong DB hay chỉ đếm request thành công? Ghi rõ, đừng coi kiểm tra một user là đã xác minh toàn bộ.
Rà lại phần verify để số lượng sai hoặc kiểm tra exhausted sai thì script phải báo fail, không chỉ in ra console.
Kiểm tra cả retry POST có thể tạo trùng và trường hợp seed dở ở bước category/coupon."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #5)</strong></summary>

Đã cập nhật [seed.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/scripts/seed.js), [coupons.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/coupons.csv) và chạy kiểm chứng lại toàn bộ. Các điểm bạn góp ý đã được xử lý như sau:

---

### 1. Sửa lại [coupons.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/coupons.csv) theo đúng nghiệp vụ & nguyên nhân lỗi

- **Ca biên `SAVE10` với `total_amount = 300000` (`min_amount_boundary`):**
  - **Giả định nghiệp vụ (nêu rõ vì SUT không có tài liệu spec chi tiết cho dấu `>=` hay `>`):** Cụm *"đơn hàng chưa đủ giá trị tối thiểu `min_order_amount`"* theo nghiệp vụ thương mại điện tử thông thường được hiểu là **áp dụng từ `min_order_amount` trở lên (`total_amount >= min_order_amount`)**.
  - Vì vậy với `SAVE10` (`10%`, `min_order_amount = 300000`), ở mức `300000` thì `expected_status = 200`, `expected_discount = 30000`, `expected_final = 270000` (không lấy dấu `>` đang lỗi trong [server.js:379](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js#L379) làm chuẩn đúng). Khi chạy test, ca này sẽ fail để ghi nhận lỗi biên của SUT.
- **Các ca `400` chỉ trả `{ error: "..." }`:**
  - Đã **để trống** `expected_discount` và `expected_final`.
  - Đã thêm cột **`expected_error_contains`** để kiểm tra đúng nguyên nhân lỗi:
    - `EXHAUST_01` (`400000`): `đã đạt giới hạn` (`exhausted`)
    - `EXPIRED`, `EXP_001` (`400000`): `hết hạn` (`expired`)
    - `FIX_001` (`150000`): `giá trị tối thiểu` (`below_min_amount`)

---

### 2. Rà lại cơ chế an toàn & verify trong [seed.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/scripts/seed.js)

1. **Không retry `POST` để tránh tạo bản ghi trùng:**
   - Trong `apiRequest()` ([L18-63](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/scripts/seed.js#L18-L63)), chỉ `GET` mới retry (tối đa 3 lần). Toàn bộ `POST` (`maxAttempts = 1`) sẽ dừng và báo lỗi ngay nếu thất bại, tránh trường hợp server đã `INSERT` thành công nhưng client retry gây trùng `users`, `categories`, `orders` hoặc `coupon_usage`.
2. **Chặn trường hợp seed dở ở bất kỳ bảng nào (kể cả `categories` / `coupons`):**
   - Trước khi seed ([L199-215](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/scripts/seed.js#L199-L215)), script kiểm tra đồng thời **cả 4 endpoint**: `users === 2`, `categories === 3`, `coupons === 4`, `orders === 0`. Nếu sai bất kỳ con số nào (ví dụ lần trước chết giữa chừng ở bước category hoặc coupon), script sẽ fail ngay và yêu cầu restart `server.js`.
3. **Verify chặt chẽ — sai số lượng hoặc sai `exhausted` là script báo FAIL (exit code `1`):**
   - Dùng `assertCondition()` ([L177-181](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/scripts/seed.js#L177-L181)) kiểm tra:
     - `Categories === 50`, `Coupons === 100`, `Users === 2012`, `Orders === 11000`, số request `POST /api/coupon-usage` thành công `=== 2000`.
     - Kiểm tra **3 user mẫu** (đầu `load_0001`, giữa `load_1001`, cuối `load_2000`): số order của từng user phải khớp `5` hoặc `6`, và `POST /api/apply-coupon` với `EXHAUST_01` phải trả `400` kèm chuỗi `"đã đạt giới hạn"`.
     - Kiểm tra `FIX_001` (`400000`) trả về `discount_amount === 50000` và `final_amount === 350000`.
4. **Làm rõ phạm vi đếm `coupon_usage`:**
   - SUT **không có API `GET` đọc bảng `coupon_usage`**, nên con số `2000` trong summary là **số request `POST /api/coupon-usage` trả về `200 OK`** (kết hợp kiểm tra chéo `EXHAUST_01 -> HTTP 400` trên 3 user mẫu), không phải `SELECT COUNT(*) FROM coupon_usage` trực tiếp từ DB. *(Muốn đếm trực tiếp trong DB thì cần truy vấn `database.sqlite` bằng `sqlite3` CLI).*

---

### 3. Kết quả chạy kiểm chứng thực tế

Đã bật tạm `server.js`, chạy `node scripts/seed.js` và tắt server tạm sau khi xong:
- **Thời gian chạy:** `39.1s` (exit code `0`)
- **Categories (API count):** `50`
- **Coupons (API count):** `100`
- **Users (API count):** `2012` (`2` mặc định + `2000` load + `10` lockout)
- **Orders (API count):** `11000`
- **Coupon usage (API OK):** `2000` request `POST /api/coupon-usage` thành công; kiểm tra `EXHAUST_01` trả `HTTP 400` ("đã đạt giới hạn") trên cả 3 user mẫu (`load_0001`, `load_1001`, `load_2000`).

[Bằng chứng đối chiếu: Artifact hoàn chỉnh: scripts/seed.js, data/users.csv, data/lockout_users.csv, data/coupons.csv]

</details>

- **3. Verdict:** `VALID`
- **4. Lý do đối chiếu:** Bản seed.js sau khi chỉnh đã tắt retry trên POST, kiểm tra đúng nội dung lỗi cho các ca 400, bắt được lỗi biên và dừng ngay khi số lượng bản ghi lệch thiết kế, đảm bảo dữ liệu đầu vào nhất quán trước mỗi lần đo tải.
- **5. Bản sinh viên sửa:** Em chạy thực tế seed.js mất 39,1 giây với exit code 0, kiểm tra lại các file CSV sinh ra và dùng bộ dữ liệu này cho toàn bộ các bài chạy phía sau.

---

### Artifact #6 — Verdict: `VALID`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #6
Tool: Google Antigravity (Gemini)
Thời gian: 23:22:07 29/11/2026
Prompt:
"Lưu thiết kế dữ liệu và kết quả verify vào REPORT.md.
Ghi rõ coupon_usage là 2000 request thành công, chỉ kiểm tra exhausted trên 3 user mẫu, không phải đếm DB.

Ghi giả định nghiệp vụ của ca bằng ngưỡng và các lỗi SUT dự kiến assertion sẽ phát hiện.

Kiểm tra CSV đang khớp với script đã sửa."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #6)</strong></summary>

Đã lưu thiết kế dữ liệu, giả định nghiệp vụ, các lỗi SUT dự kiến phát hiện và kết quả verify vào [REPORT.md](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/REPORT.md).

### Tóm tắt đối chiếu CSV với [seed.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/scripts/seed.js)
- [users.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/users.csv): **2001 dòng** (1 header + 2000 user tải), header `email,password,name,shipping_address,phone`.
- [lockout_users.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/lockout_users.csv): **11 dòng** (1 header + 10 user lockout), header `email,correct_password,wrong_password,name`.
- [coupons.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/coupons.csv): **12 dòng** (1 header + 11 ca), header `code,total_amount,expected_status,expected_discount,expected_final,expected_error_contains,case_type` — đã bao gồm ca biên `SAVE10,300000,200,30000,270000,,min_amount_boundary`, các ca `400` để trống `expected_discount`/`expected_final` và kiểm tra theo `expected_error_contains`.

### Các điểm đã ghi rõ trong [REPORT.md](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/REPORT.md)
- **`coupon_usage`:** Ghi rõ `2000` là số request `POST /api/coupon-usage` trả `HTTP 200` thành công, và kiểm tra `EXHAUST_01 -> HTTP 400` chỉ thực hiện trên **3 user mẫu** (`load_0001`, `load_1001`, `load_2000`), không phải đếm trực tiếp trong DB vì SUT không có endpoint `GET` cho `coupon_usage`.
- **Giả định nghiệp vụ & lỗi SUT dự kiến bắt được:** Ghi rõ giả định `total_amount >= min_order_amount` cho ca bằng ngưỡng `300000`, cùng 2 lỗi SUT dự kiến assertion sẽ làm fail để ghi nhận bug (`total_amount * (1 - coupon.discount_value)` ở `server.js:400, 420` và dấu `>` thay vì `>=` ở `server.js:379`).

[Bằng chứng đối chiếu: Artifact cập nhật: REPORT.md (Mục 1–6)]

</details>

- **3. Verdict:** `VALID`
- **4. Lý do đối chiếu:** Nội dung tổng hợp vào báo cáo đã tách bạch rõ con số 2.000 lượt gửi request tạo coupon_usage thành công với việc kiểm tra mẫu trên 3 tài khoản đại diện, đồng thời nêu rõ giả định ở mốc biên 300.000đ khớp với cấu trúc CSV.
- **5. Bản sinh viên sửa:** Em rà lại số dòng thực tế trong users.csv, lockout_users.csv và coupons.csv thấy đã khớp hoàn toàn với seed.js nên giữ phần mô tả này cho mục chuẩn bị dữ liệu trong REPORT.md.

---

### Artifact #7 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #7
Tool: Google Antigravity (Gemini)
Thời gian: 23:31:57 29/11/2026
Prompt:
"Giờ sang thiết kế 3 kịch bản performance: Load, Stress và Spike.
Đọc đề HW05, REPORT.md và CSV hiện có. Cả 3 kịch bản dùng chung flow:
01 Login
02 GET /api/users/me
03 GET /api/categories
04 GET /api/coupons
05 GET /api/orders/my-orders
06 PUT /api/users/me
07 POST /api/apply-coupon

Dựa trên cấu hình máy trong hardware report, đề xuất cho từng kịch bản:
- Số VU và cách tăng/giảm tải.
- Ramp-up, thời gian chạy và think-time.
- Mục đích đo và lý do chọn các thông số.
- Điều kiện dừng để tránh chạy tải không kiểm soát.
Nêu cách cấp tài khoản riêng cho VU và giữ tài khoản lockout tách khỏi luồng đo tải chính.

2000 tài khoản trong CSV là dữ liệu sẵn có không có nghĩa phải chạy 2000 VU ngay.
Chọn 3 listener/report khác nhau theo yêu cầu đề. Nếu thiếu thông tin cấu hình máy thì nói rõ, không tự đoán.

Trước mắt chỉ trả bảng thiết kế để tôi review. Chưa sinh JMX, chưa chạy test."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #7)</strong></summary>

Dưới đây là bảng thiết kế 3 kịch bản **Load**, **Stress**, và **Spike** cho flow 01 → 07, đối chiếu với cấu hình máy trong [hardware_dxdiag.png](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/screenshots/hardware_dxdiag.png), [REPORT.md](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/REPORT.md) và các file CSV hiện có.

---

### 1. Thông số phần cứng ghi nhận từ `hardware_dxdiag.png`

- **Model:** ASUS TUF Dash F15 (`FX517ZC_FX517ZC`)
- **CPU:** 12th Gen Intel Core i5-12450H (**12 CPUs**, ~2.0 GHz)
- **RAM:** **24,576 MB (24 GB)**
- **OS:** Windows 11 Home Single Language 64-bit (Build 26200)
- **Điểm lưu ý về môi trường:** JMeter (bộ sinh tải) và SUT (`Node.js` + `SQLite`) chạy **trên cùng 1 máy** (localhost). `Node.js` chạy đơn luồng event loop, còn `SQLite` không bật WAL nên chỉ cho 1 thao tác ghi tại một thời điểm (ảnh hưởng trực tiếp ở Bước `01` và `06`).
- **Thông tin còn thiếu trong `hardware_dxdiag.png`:** chưa có thông tin loại ổ cứng (**SSD/NVMe hay HDD** — ảnh hưởng lớn đến tốc độ ghi `database.sqlite`) và trạng thái nguồn/nhiệt độ khi chạy tải dài.

---

### 2. Bảng thiết kế 3 kịch bản (Load / Stress / Spike)

| Hạng mục | 1. Load Test | 2. Stress Test | 3. Spike Test |
|---|---|---|---|
| **Mục đích đo** | Đánh giá hiệu năng ổn định ở mức tải kỳ vọng bình thường (latency, p95, throughput, mức tiêu thụ CPU/RAM). | Tìm **điểm bão hòa / điểm gãy** (khi nào `SQLITE_BUSY`, `5xx`, hoặc p95 tăng vọt). | Kiểm tra khả năng chịu **tải tăng vọt đột ngột** và **tốc độ hồi phục** sau khi tải rút xuống. |
| **Số VU & Cách tăng/giảm tải** | **50 VU** cố định sau ramp-up. | Tăng dần theo bậc tới **500 VU** (4 bậc: `50 → 150 → 300 → 500 VU`, mỗi bậc giữ `90s`). *(Nếu dùng Thread Group chuẩn không plugin: ramp-up tuyến tính `0 → 500 VU`).* | **3 pha:**<br>• Pha 1 (Baseline): `20 VU` (`60s`)<br>• Pha 2 (Spike): bơm vọt lên `300 VU` (`60s`)<br>• Pha 3 (Recovery): hạ về `20 VU` (`90s`) |
| **Ramp-up** | **60s** (~0.83 VU/s) | **30s** cho mỗi bậc tăng (hoặc **300s** nếu ramp tuyến tính `0 → 500 VU`) | Pha 1: **10s**<br>Pha 2 (Spike): **5s** (tăng sốc ~60 VU/s) |
| **Thời gian chạy** | **300s (5 phút)** giữ tải ổn định (tổng ~6 phút) | **~450s (7.5 phút)** qua 4 bậc (hoặc đến khi chạm điều kiện dừng) | **~225s (~3.75 phút)** cho cả 3 pha |
| **Think-time** | **1000–2000ms** (Uniform Random Timer) | **500–1000ms** (ép RPS cao hơn để chạm ngưỡng khóa ghi SQLite) | **300–500ms** (dồn request đồng thời đúng tính chất spike) |
| **Lý do chọn thông số** | 50 VU × 7 bước với think-time ~1.5s tạo ~30–35 req/s. Đủ tải ghi `UPDATE users` liên tục mà không làm nghẽn local loopback hay tràn CPU của i5-12450H khi chạy chung JMeter + Node. | 2000 user sẵn có dùng để đảm bảo không trùng dữ liệu, không cần chạy 2000 VU cùng lúc. Trên 1 laptop chạy chung JMeter + SQLite (không WAL), ngưỡng gãy thường xuất hiện trong vùng `150–500 VU`. | Mức nhảy `20 → 300 VU` trong `5s` tạo sốc kết nối rõ rệt lên event loop Node.js mà vẫn tránh làm treo cứng JMeter GUI/JVM trên máy 24GB RAM. |
| **Điều kiện dừng sớm** | • Backend crash (`ECONNREFUSED`)<br>• Lỗi hạ tầng `5xx`/timeout > **5%** kéo dài 30s<br>• CPU > **90%** hoặc RAM > **90%** | • Lỗi hạ tầng (`5xx`, `SQLITE_BUSY`, timeout) > **15%** liên tục 30s<br>• p95 > **5000ms** liên tục 30s<br>• Backend crash hoặc CPU chạm **100%** kéo dài | • Backend crash (`ECONNREFUSED`)<br>• Sau khi hạ về `20 VU` ở Pha 3 mà lỗi `5xx` vẫn > **20%** hoặc latency không giảm sau `60s` |
| **Listener / Report riêng (không lặp)** | **Summary Report** *(xem Throughput, Avg, Min, Max, Error % tổng quan)* | **Aggregate Report** *(xem p90, p95, p99 để xác định chính xác điểm gãy)* | **Response Time Graph** *(hoặc **View Results in Table** — tránh `View Results Tree` khi chạy 300 VU vì dễ tràn RAM JMeter)* |

*(Lưu ý khi chạy thật: nên thực thi qua CLI `jmeter -n -t ... -l ...jtl -e -o ...` để tiết kiệm RAM cho JMeter, rồi mới mở `.jtl` bằng đúng loại Listener tương ứng của từng kịch bản để chụp báo cáo theo yêu cầu đề).*

---

### 3. Cách cấp tài khoản riêng cho VU & Tách tài khoản Lockout

1. **Cấp tài khoản riêng cho luồng đo tải chính (`01 → 07`):**
   - Dùng `CSV Data Set Config` trỏ tới [users.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/users.csv) (2000 tài khoản `load_0001` → `load_2000`).
   - Thiết lập `Sharing mode = All threads`, `Recycle on EOF = True`, `Stop thread on EOF = False`.
   - Do số VU đồng thời tối đa là `50` (Load), `500` (Stress), `300` (Spike) — đều nhỏ hơn `2000` — nên tại mọi thời điểm, **mỗi VU đang chạy đều giữ một tài khoản riêng biệt**, không gây tranh chấp ghi đè cùng 1 dòng `users` ở Bước `06` (`PUT /api/users/me`) hay ghi đè `login_attempts` ở Bước `01`.

2. **Tách tài khoản Lockout khỏi luồng đo tải chính:**
   - Các tài khoản trong [lockout_users.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/lockout_users.csv) (`lock_001` → `lock_010`) **không nằm trong `users.csv`**.
   - Nếu cần kiểm chứng cơ chế khóa tài khoản 3 phút (`403`), tách thành **Thread Group riêng** (chạy độc lập với `1–5 VU` dùng `wrong_password` từ `lockout_users.csv`), không trộn vào kết quả throughput/latency của luồng `01 → 07`.

3. **Lưu ý về Error % ở Bước `07` (`coupons.csv`):**
   - Trong [coupons.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/coupons.csv) có các ca `SAVE10` (`400000`, `300000`) và `PCT_001` (`500000`) được giữ assertion theo nghiệp vụ đúng nên sẽ **Fail do bug có sẵn của SUT**. Khi đánh giá **Điều kiện dừng** ở bảng trên, chỉ tính **lỗi hạ tầng/tải** (`5xx`, `SQLITE_BUSY`, timeout, `ECONNREFUSED`), không tính lỗi assertion của các bug chức năng cố định này.

Bạn xem các thông số VU, ramp-up, thời gian chạy và cách chia 3 report views như trên đã hợp lý chưa? Nếu đồng ý, tôi sẽ tiến hành sinh các file `.jmx` theo đúng quy ước tên `{StudentID}_{ScenarioType}_{YYYYMMDD}` (bạn cho tôi biết `StudentID` luôn nếu muốn sinh đúng tên file).

[Bằng chứng đối chiếu: Đối chiếu phần cứng: screenshots/hardware_dxdiag.png]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** AI đọc đúng cấu hình máy từ ảnh dxdiag nhưng thiết kế vẫn dùng CSVDataSet mặc định khiến tài khoản bị đổi sau mỗi vòng lặp. Bên cạnh đó, mức Stress dừng ở 500 VU còn khá thấp so với khả năng xử lý thực tế trên localhost nên khó quan sát diễn biến khi tải tăng cao hơn.
- **5. Bản sinh viên sửa:** Qua lượt #8 và #9, em nâng kịch bản Stress lên 5 bậc tới 1.000 VU, chốt thời lượng Load 360 giây, Stress 450 giây, Spike 210 giây và đổi cơ chế cấp tài khoản để mỗi VU giữ cố định một user suốt bài chạy.

---

### Artifact #8 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #8
Tool: Google Antigravity (Gemini)
Thời gian: 00:24:25 30/11/2026
Prompt:
"Điều chỉnh thiết kế để Stress tăng dần tới tối đa 1000 VU. Load và Spike chọn mức phù hợp, không cần cả ba đều lên 1000.
Chốt timeline, phạm vi think-time và cách giữ tài khoản riêng cho từng VU. 
Sau đó sinh từng JMX, bắt đầu với Load, kèm cách chạy thử 1 VU × 1 vòng để tôi kiểm tra trước."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #8)</strong></summary>

Đã điều chỉnh thiết kế (Stress lên tới **1000 VU**, giữ Load và Spike ở mức phù hợp với laptop chạy chung JMeter + SQLite) và sinh file JMX đầu tiên cho kịch bản **Load**.

---

### 1. Bảng thiết kế đã chốt (Load / Stress / Spike)

| Hạng mục | 1. Load Test | 2. Stress Test | 3. Spike Test |
|---|---|---|---|
| **Số VU & Hình dạng tải** | **50 VU** (giữ ổn định) | Tăng dần tới **1000 VU** theo 5 bậc:<br>`100 → 250 → 500 → 750 → 1000 VU` *(hoặc ramp tuyến tính `0 → 1000 VU` nếu dùng Thread Group chuẩn)* | **3 pha:**<br>`20 VU` (Baseline) → `300 VU` (Spike) → `20 VU` (Recovery) |
| **Timeline chi tiết** | • Ramp-up: `0–60s` (`0 → 50 VU`)<br>• Hold: `60–360s` (`300s` giữ tải)<br>• **Tổng: `360s` (6 phút)** | • Mỗi bậc tăng `30s` ramp + `60s` giữ tải (5 bậc × `90s`)<br>• **Tổng: `450s` (7.5 phút)** *(hoặc `0–450s` ramp tuyến tính tới `1000 VU`)* | • `0–60s`: `20 VU` (ramp `10s`)<br>• `60–120s`: `300 VU` (ramp `5s`)<br>• `120–210s`: `20 VU` (hồi phục `90s`)<br>• **Tổng: `210s` (3.5 phút)** |
| **Think-time** | **1000 – 2000 ms** (`Uniform Random Timer`) | **500 – 1000 ms** | **300 – 500 ms** |
| **Mục đích đo** | Đo hiệu năng ổn định ở tải bình thường (Throughput, Avg, p95, CPU/RAM). | Tìm **điểm bão hòa / điểm gãy** (`SQLITE_BUSY`, `5xx`, p95 vọt lên) trong dải `100–1000 VU`. | Đo sức chịu **sốc tải đột ngột** (`20 → 300 VU` trong `5s`) và khả năng **hồi phục** sau khi tải rút. |
| **Điều kiện dừng sớm** | • Backend crash (`ECONNREFUSED`)<br>• Lỗi hạ tầng `5xx`/timeout > **5%** trong 30s<br>• CPU hoặc RAM > **90%** | • Lỗi hạ tầng (`5xx`, `SQLITE_BUSY`, timeout) > **15%** liên tục 30s<br>• p95 > **5000 ms** liên tục 30s<br>• Backend crash / CPU **100%** kéo dài | • Backend crash (`ECONNREFUSED`)<br>• Ở pha Recovery (`120–210s`) lỗi `5xx` vẫn > **20%** hoặc latency không giảm sau 60s |
| **Report View riêng** | **Summary Report** | **Aggregate Report** | **Response Time Graph** *(hoặc **View Results in Table**)* |

### 2. Cách giữ tài khoản riêng cho từng VU
- Cả 3 kịch bản dùng `CSV Data Set Config` trỏ tới [users.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/users.csv) (`2000` user `load_0001` → `load_2000`) với:
  - `Sharing mode = All threads`
  - `Recycle on EOF = True`, `Stop thread on EOF = False`
- Vì số VU đồng thời tối đa ở cả 3 bài (`50`, `1000`, `300`) đều **≤ 2000**, mỗi VU đang hoạt động tại một thời điểm luôn giữ một tài khoản riêng, không giẫm chân nhau ở Bước `01` (`login_attempts`) và Bước `06` (`PUT /api/users/me`).
- Tài khoản lockout trong [lockout_users.csv](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/data/lockout_users.csv) tách hoàn toàn khỏi `users.csv`.

---

### 3. File JMX Load đã sinh

- Đường dẫn: [STUDENTID_Load_20261130.jmx](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/test-plans/STUDENTID_Load_20261130.jmx) *(nhớ đổi `STUDENTID` thành MSSV của bạn trước khi nộp)*.
- Đã cấu hình sẵn:
  - Flow đầy đủ `01 → 07`, correlate `$.token` và `$.user.id` từ Bước `01`.
  - Think-time `1000–2000 ms`, Listener **Summary Report**.
  - `JSR223Assertion` (Groovy) ở Bước `07` đối chiếu động theo `coupons.csv`: các ca `400` kiểm tra đúng `expected_error_contains`; các ca `200` như `SAVE10` (`400000`, `300000`) và `PCT_001` (`500000`) sẽ **FAIL** đúng như thiết kế để bắt bug SUT.
  - Tham số Thread Group dùng biến `${__P(threads,50)}`, `${__P(rampup,60)}`, `${__P(duration,300)}`, `${__P(loops,-1)}`, `${__P(scheduler,true)}` để chạy thử `1 VU × 1 vòng` mà không cần sửa file `.jmx`.

---

### 4. Cách chạy thử `1 VU × 1 vòng` để kiểm tra trước

1. **Terminal 1 — Khởi động SUT & Seed dữ liệu:**
   ```powershell
   node "D:\HCM Ú\Năm 4\Testing\HW05\eshop-sut\backend\server.js"
   ```
   *(Ở terminal khác)*:
   ```powershell
   node "D:\HCM Ú\Năm 4\Testing\HW05\scripts\seed.js"
   ```

2. **Terminal 2 — Chạy thử `1 VU × 1 vòng` bằng JMeter CLI:**
   ```powershell
   cd "D:\HCM Ú\Năm 4\Testing\HW05"
   jmeter -n -t test-plans\STUDENTID_Load_20261130.jmx -Jthreads=1 -Jrampup=1 -Jloops=1 -Jscheduler=false -l results\smoke_load.jtl
   ```
   - **Kiểm tra nhanh kết quả:** Các bước `01 → 06` phải `PASS` (`200`). Bước `07` sẽ `PASS` nếu dòng đầu tiên của `coupons.csv` là `FIX_001` (`400000` → `200`).
   - Sau khi bạn xác nhận `1 VU × 1 vòng` chạy ổn, tôi sẽ sinh tiếp 2 file JMX cho **Stress** và **Spike**.

[Bằng chứng đối chiếu: Artifact sinh bản đầu: test-plans/STUDENTID_Load_20261130.jmx]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Khi mở file JMX của bài Load ra kiểm tra, em thấy 4 lỗi: tài khoản vẫn đổi theo vòng lặp, tổng duration mới để 300 giây nên hụt mất 60 giây ramp-up, thẻ boolProp của scheduler lại nhét biểu thức chuỗi làm JMeter hiểu thành false, các bước 02–07 vẫn chạy tiếp dù bước login thất bại, và assertion mới chỉ nhìn mã HTTP 200.
- **5. Bản sinh viên sửa:** Ở lượt #9, em đổi sang dùng JSR223PreProcessor gán user cố định theo chỉ số thread, xóa token cũ trước mỗi lần login, sửa scheduler thành true với duration 360 giây, bọc bước 02–07 trong IfController và thêm kiểm tra trường JSON cho các bước 01–06.

---

### Artifact #9 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #9
Tool: Google Antigravity (Gemini)
Thời gian: 00:32:12 30/11/2026
Prompt:
"CSV user hiện vẫn đổi theo vòng lặp. Sửa để mỗi VU giữ một tài khoản cố định suốt lần chạy, không trùng VU khác.
Duration đang 300, sửa thành tổng 360s cho đúng thiết kế. Kiểm tra lại scheduler vì đang đặt ${__P(scheduler,true)}
trong boolProp; bảo đảm chế độ chạy theo thời gian và chế độ smoke theo số vòng thực sự hoạt động.
Thêm điều kiện bỏ qua 02–07 nếu login thất bại hoặc không lấy được token/userId. Assertion 01–06 bổ sung kiểm tra nội dung cần thiết, không chỉ HTTP 200.
Giữ timer 1–2 giây trước mỗi request như file hiện tại và ghi rõ cách đặt này trong thiết kế. Giữ assertion coupon theo CSV đã chốt.
Sửa xong hướng dẫn tôi chạy 1 VU × 1 vòng trước, rồi 1 VU × 11 vòng để kiểm tra đủ các ca coupon.
"
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #9)</strong></summary>

Đã cập nhật [STUDENTID_Load_20261130.jmx](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/test-plans/STUDENTID_Load_20261130.jmx) theo đầy đủ các yêu cầu của bạn:

### 1. Các điểm đã sửa trong JMX Load

1. **Mỗi VU giữ 1 tài khoản cố định suốt lần chạy, không trùng VU khác:**
   - Bỏ `CSV Data Set Config` cho `users.csv` (vì `CSVDataSet` đọc dòng mới ở mỗi vòng lặp).
   - Thay bằng `JSR223PreProcessor` (`Bind Fixed User Per VU from users.csv`) gắn ở Bước `01`: đọc `../data/users.csv` 1 lần vào `props`, ánh xạ theo `ctx.getThreadNum()` (VU #0 → `load_0001`, VU #1 → `load_0002`, ...) và lưu cờ `user_initialized = true` vào `vars` để giữ nguyên tài khoản đó xuyên suốt mọi vòng lặp của VU.
   - Đồng thời reset `token = "TOKEN_NOT_FOUND"` và `userId = "0"` trước mỗi lần gọi `01 POST /api/login` để tránh dùng nhầm token cũ từ vòng trước.
2. **Chốt Duration `360s` & sửa `scheduler`:**
   - Đặt `<boolProp name="ThreadGroup.scheduler">true</boolProp>` (giá trị boolean tường minh thay vì `${__P(scheduler,true)}`), `ThreadGroup.duration = ${__P(duration,360)}` và `LoopController.loops = ${__P(loops,-1)}`.
   - Khi chạy full Load mặc định (`loops=-1, duration=360`), test chạy đủ **360s** (`60s` ramp-up + `300s` giữ tải). Khi chạy smoke (`-Jloops=1` hoặc `-Jloops=11`), `LoopController` hoàn tất đúng số vòng là tự dừng ngay, không cần chờ hết `360s`.
3. **Bỏ qua `02–07` nếu login thất bại hoặc thiếu `token`/`userId`:**
   - Bọc toàn bộ Bước `02 → 07` trong `IfController` (`useExpression = true`) kiểm tra:
     `JMeterThread.last_sample_ok == "true" && token != null && token != "TOKEN_NOT_FOUND" && userId != null && userId != "0"`.
4. **Bổ sung Assertion nội dung cho `01–06` (không chỉ HTTP 200):**
   - `01 POST /api/login`: HTTP `200` + body chứa `"Login successful"`, `"token"`, `"user"`.
   - `02 GET /api/users/me`: HTTP `200` + body chứa `${email}` của đúng VU đang chạy.
   - `03 GET /api/categories`: HTTP `200` + body chứa `"Điện thoại"` và `"name"`.
   - `04 GET /api/coupons`: HTTP `200` + body chứa `"SAVE10"` và `"FIX_001"`.
   - `05 GET /api/orders/my-orders`: HTTP `200` + body chứa `"total_amount"` và `"status"`.
   - `06 PUT /api/users/me`: HTTP `200` + body chứa `"Profile updated"`.
   - `07 POST /api/apply-coupon`: giữ nguyên `JSR223Assertion` đối chiếu `coupons.csv` (`expected_status`, `expected_discount`, `expected_final`, `expected_error_contains`).
5. **Think-time (ghi rõ trong thiết kế):**
   - Giữ `UniformRandomTimer` (`ConstantTimer.delay = 1000`, `RandomTimer.range = 1000`) đặt ở **cấp Thread Group**, nghĩa là JMeter chèn **1000–2000 ms trước mỗi request** (`01 → 07`, tổng ~7–14s think-time mỗi vòng lặp).

---

### 2. Hướng dẫn chạy kiểm tra (sau khi đã bật `server.js` và chạy `scripts/seed.js`)

#### Bước A — Chạy thử `1 VU × 1 vòng` (~10s)
```powershell
cd "D:\HCM Ú\Năm 4\Testing\HW05"
jmeter -n -t test-plans\STUDENTID_Load_20261130.jmx -Jthreads=1 -Jrampup=1 -Jloops=1 -l results\smoke_1x1.jtl
```
- **Kỳ vọng:** File `results\smoke_1x1.jtl` có đúng **7 dòng** (`01 → 07`), tất cả `success=true` (vì dòng đầu `coupons.csv` là `FIX_001,400000`).

#### Bước B — Chạy thử `1 VU × 11 vòng` (~115s, kiểm tra đủ 11 ca coupon)
```powershell
cd "D:\HCM Ú\Năm 4\Testing\HW05"
jmeter -n -t test-plans\STUDENTID_Load_20261130.jmx -Jthreads=1 -Jrampup=1 -Jloops=11 -l results\smoke_1x11.jtl
```
- **Kỳ vọng:**
  - File `results\smoke_1x11.jtl` có **77 dòng** (11 vòng × 7 bước), cả 11 vòng đều dùng duy nhất tài khoản `load_0001@eshop.com`.
  - Các bước `01 → 06` **PASS 100%**.
  - Bước `07` **PASS 8 ca** (`FIX_001..003`, `BIGBUY`, `EXHAUST_01`, `EXPIRED`, `EXP_001`, `FIX_001 below_min_amount`) và **FAIL đúng 3 ca bug SUT** (`SAVE10 400000`, `PCT_001 500000`, `SAVE10 300000`).

Chạy xong 2 bài smoke này nếu ổn thì báo tôi để sinh tiếp 2 JMX **Stress** và **Spike**.

[Bằng chứng đối chiếu: Artifact cập nhật: test-plans/STUDENTID_Load_20261130.jmx]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Chạy thử smoke 1×1 (7 mẫu) và 1×11 (77 mẫu) đã chạy trọn luồng và bắt đúng 3 ca lỗi coupon như tính toán. Tuy nhiên khi đọc lại đoạn code Groovy lấy user, em phát hiện phép chia lấy dư (%) sẽ âm thầm cho hai VU dùng chung tài khoản nếu số dòng CSV ít hơn số thread.
- **5. Bản sinh viên sửa:** Sang lượt #11, em bỏ phép chia lấy dư trong script chọn tài khoản, thêm điều kiện dừng bài test ngay nếu thiếu dòng dữ liệu trong CSV và đổi tên file JMX theo đúng mẫu MSSV_Scenario_YYYYMMDD.

---

### Artifact #10 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #10
Tool: Google Antigravity (Gemini)
Thời gian: 00:54:07 30/11/2026
Prompt:
"Load đã smoke đủ 77 sample, fail đúng 3 ca coupon dự kiến. Giờ sinh tiếp Stress và Spike theo thiết kế đã chốt:
Stress tăng theo bậc tới 1000 VU, Spike 20 → 300 → 20 VU.

Áp dụng các sửa đổi từ Load. Nếu dùng nhiều Thread Group thì chia tài khoản riêng giữa các nhóm để không trùng user. Giữ cùng flow 01–07 và ba listener khác nhau. Kèm cách smoke test từng plan trước khi chạy tải thật."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #10)</strong></summary>

Đã sinh hoàn chỉnh 2 file JMX cho **Stress** và **Spike** (đã kiểm tra hợp lệ XML cho JMeter 5.6.3), áp dụng đầy đủ các sửa đổi từ **Load** và chia dải tài khoản tách biệt hoàn toàn giữa các Thread Group:

---

### 1. [STUDENTID_Stress_20261130.jmx](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/test-plans/STUDENTID_Stress_20261130.jmx)

- **Cấu trúc 5 Thread Group nối bậc (`100 → 250 → 500 → 750 → 1000 VU`, tổng `450s`):**
  - **Step 1 (`0–450s`):** `100 VU`, ramp `30s`, `offset = 0` → dùng `load_0001` → `load_0100`
  - **Step 2 (`90–450s`):** `+150 VU` (`250` tổng), ramp `30s`, `offset = 100` → dùng `load_0101` → `load_0250`
  - **Step 3 (`180–450s`):** `+250 VU` (`500` tổng), ramp `30s`, `offset = 250` → dùng `load_0251` → `load_0500`
  - **Step 4 (`270–450s`):** `+250 VU` (`750` tổng), ramp `30s`, `offset = 500` → dùng `load_0501` → `load_0750`
  - **Step 5 (`360–450s`):** `+250 VU` (`1000` tổng), ramp `30s`, `offset = 750` → dùng `load_0751` → `load_1000`
- **Think-time:** `500–1000 ms` trước mỗi request (`UniformRandomTimer`).
- **Listener riêng:** **Aggregate Report** (`StatVisualizer`).

---

### 2. [STUDENTID_Spike_20261130.jmx](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/test-plans/STUDENTID_Spike_20261130.jmx)

- **Cấu trúc 2 Thread Group (`20 → 300 → 20 VU`, tổng `210s`):**
  - **Baseline & Recovery (`0–210s`):** `20 VU`, ramp `10s`, `offset = 0` → dùng `load_0001` → `load_0020`
  - **Spike Burst (`60–120s`):** `+280 VU` (`300` tổng), ramp `5s`, `offset = 20` → dùng `load_0021` → `load_0300` (tự dừng ở giây `120` để TG1 chạy tiếp pha Recovery `120–210s`)
- **Think-time:** `300–500 ms` trước mỗi request (`UniformRandomTimer`).
- **Listener riêng:** **Response Time Graph** (`RespTimeGraphVisualizer`).

*(Cả 2 file đều giữ nguyên: mỗi VU gắn 1 user cố định theo `offset + ctx.getThreadNum()`, reset `token`/`userId` trước mỗi lần login, `IfController` bỏ qua `02–07` nếu login fail, assertion nội dung cho `01–06`, và `JSR223Assertion` theo `coupons.csv` ở Bước `07`.)*

---

### 3. Cách Smoke Test từng plan trước khi chạy tải thật

1. **Smoke Stress (kiểm tra cả 5 Thread Group — mỗi nhóm `1 VU × 1 vòng`, bỏ delay, tổng `35 samples`):**
   ```powershell
   cd "D:\HCM Ú\Năm 4\Testing\HW05"
   jmeter -n -t test-plans\STUDENTID_Stress_20261130.jmx -Jtg1_threads=1 -Jtg1_ramp=1 -Jtg2_threads=1 -Jtg2_delay=0 -Jtg2_ramp=1 -Jtg3_threads=1 -Jtg3_delay=0 -Jtg3_ramp=1 -Jtg4_threads=1 -Jtg4_delay=0 -Jtg4_ramp=1 -Jtg5_threads=1 -Jtg5_delay=0 -Jtg5_ramp=1 -Jloops=1 -l results\smoke_stress.jtl
   ```

2. **Smoke Spike (kiểm tra cả 2 Thread Group — mỗi nhóm `1 VU × 1 vòng`, bỏ delay, tổng `14 samples`):**
   ```powershell
   cd "D:\HCM Ú\Năm 4\Testing\HW05"
   jmeter -n -t test-plans\STUDENTID_Spike_20261130.jmx -Jbase_threads=1 -Jbase_ramp=1 -Jspike_threads=1 -Jspike_delay=0 -Jspike_ramp=1 -Jloops=1 -l results\smoke_spike.jtl
   ```

3. **Chạy tải thật (nhớ restart `server.js` + chạy lại `scripts/seed.js` trước mỗi bài, và đổi `STUDENTID` thành MSSV của bạn):**
   ```powershell
   jmeter -n -t test-plans\STUDENTID_Load_20261130.jmx   -l results\load.jtl   -e -o reports\load_html
   jmeter -n -t test-plans\STUDENTID_Stress_20261130.jmx -l results\stress.jtl -e -o reports\stress_html
   jmeter -n -t test-plans\STUDENTID_Spike_20261130.jmx  -l results\spike.jtl  -e -o reports\spike_html
   ```

[Bằng chứng đối chiếu: Artifact sinh bản đầu: test-plans/STUDENTID_Stress_20261130.jmx, STUDENTID_Spike_20261130.jmx]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Hai file Stress và Spike đã chia tách dải user giữa các Thread Group bằng biến userOffset và gắn 3 loại listener khác nhau theo đề bài, nhưng đoạn script đọc CSV bên trong vẫn còn giữ phép chia lấy dư giống bản Load trước đó.
- **5. Bản sinh viên sửa:** Ở lượt #11, em cập nhật đồng bộ cả ba file Load, Stress và Spike: xóa phép chia lấy dư, kiểm tra đủ số lượng user trước khi chạy và đặt tên file thống nhất theo MSSV 23120393.

---

### Artifact #11 — Verdict: `VALID`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #11
Tool: Google Antigravity (Gemini)
Thời gian: 19:03:19 30/11/2026
Prompt:
"Vẫn còn lines[threadIdx % lines.size()]. Bỏ modulo và kiểm tra đủ user trước khi chạy, thiếu thì báo lỗi và dừng rõ ràng.
Áp dụng cho cả ba plan, giữ nguyên các thông số khác"
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #11)</strong></summary>

Đã cập nhật cả 3 test plan (giữ nguyên toàn bộ các thông số khác):

- [23120393_Load_20261130.jmx](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/test-plans/23120393_Load_20261130.jmx) (`XML_OK`, đã bỏ `% lines.size()`)
- [23120393_Stress_20261130.jmx](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/test-plans/23120393_Stress_20261130.jmx) (`XML_OK`, đã bỏ `% lines.size()`)
- [23120393_Spike_20261130.jmx](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/test-plans/23120393_Spike_20261130.jmx) (`XML_OK`, đã bỏ `% lines.size()`)

### Thay đổi đã áp dụng trong `JSR223PreProcessor`
- Bỏ `lines[threadIdx % lines.size()]`, thay bằng truy xuất trực tiếp `lines[threadIdx]`.
- Thêm kiểm tra biên trước khi lấy dòng user:
  ```groovy
  if (threadIdx >= lines.size()) {
      String msg = "FATAL: Not enough users in ../data/users.csv! VU index " + threadIdx + " requires at least " + (threadIdx + 1) + " users, but found only " + lines.size() + "."
      log.error(msg)
      System.err.println(msg)
      ctx.getThread().stop()
      ctx.getEngine().askThreadsToStop()
      throw new IllegalStateException(msg)
  }
  ```
- Nếu `users.csv` không đủ số tài khoản cho bất kỳ VU nào, JMeter sẽ ghi lỗi rõ ràng ra `jmeter.log` và `stderr`, dừng thread hiện tại và yêu cầu engine dừng bài test ngay trước khi gửi `01 POST /api/login`.

[Bằng chứng đối chiếu: Artifact hoàn chỉnh: test-plans/23120393_Load_20261130.jmx, 23120393_Stress_20261130.jmx, 23120393_Spike_20261130.jmx]

</details>

- **3. Verdict:** `VALID`
- **4. Lý do đối chiếu:** Cả ba file JMX sau khi sửa đều đã bỏ hẳn toán tử chia lấy dư, kiểm tra tràn chỉ số user rõ ràng và giữ đúng thông số thời gian, think-time cũng như bộ kiểm tra kết quả của từng bước.
- **5. Bản sinh viên sửa:** Em mở lại XML của cả ba plan kiểm tra lần cuối, chạy smoke cho từng bài thấy hoạt động ổn định rồi mới bắt đầu chạy đo tải chính thức.

---

### Artifact #12 — Verdict: `VALID`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #12
Tool: Google Antigravity (Gemini)
Thời gian: 21:56:03 30/11/2026
Prompt:
"Bổ sung REPORT.md phần thiết kế ba kịch bản, lý do chọn thông số, các lỗi JMX đã sửa và kết quả smoke từ JTL thực tế."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #12)</strong></summary>

Đã bổ sung đầy đủ vào [REPORT.md](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/REPORT.md):

- **Mục 7 — Thiết kế 3 kịch bản (Load / Stress / Spike) & Lý do chọn thông số:** Đối chiếu cấu hình từ [hardware_dxdiag.png](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/screenshots/hardware_dxdiag.png) (`i5-12450H`, `24 GB RAM`, ghi rõ còn thiếu thông tin loại ổ cứng), bảng thông số VU/ramp-up/timeline/think-time (đặt cấp Thread Group trước mỗi request `01–07`), dải user tách biệt theo từng Thread Group, điều kiện dừng sớm và 3 listener riêng (`Summary Report`, `Aggregate Report`, `Response Time Graph`).
- **Mục 8 — Các lỗi & Hạn chế JMX đã sửa:** Ghi đủ 6 điểm (đổi `CSVDataSet` user sang `JSR223PreProcessor` cố định theo `userOffset + ctx.getThreadNum()`, bỏ `% lines.size()` và chặn thiếu user, sửa `scheduler` trong `boolProp` + chốt `360s`, thêm `IfController`, bổ sung assertion nội dung `01–06`, sửa `&amp;` trong Spike JMX).
- **Mục 9 — Kết quả Smoke Test từ JTL thực tế:** Đối chiếu trực tiếp 4 file `.jtl` trong `results/` (`smoke_1x1_20261130_004126.jtl`: `7/7` Pass; `smoke_1x11_20261130_004441.jtl`: `74/77` Pass, `3` Fail đúng 2 bug SUT ở Bước `07`; `smoke_stress_20261130_205344.jtl`: `34/40` Pass với `5` ca `401` được `IfController` bỏ qua `02–07` và `1` Fail bug `SAVE10`; `smoke_spike_20261130_205344.jtl`: `14/16` Pass với `2` ca `401` được `IfController` bỏ qua `02–07`).

[Bằng chứng đối chiếu: Artifact cập nhật: REPORT.md (Mục 7–9); đối chiếu results/smoke_*.jtl]

</details>

- **3. Verdict:** `VALID`
- **4. Lý do đối chiếu:** Phần tổng hợp kết quả smoke trong báo cáo đã bóc tách riêng các lần đăng nhập lỗi 401 lúc thử nghiệm chưa seed DB, cho thấy IfController ngắt đúng các bước 02–07 phía sau và ghi nhận khớp các ca lỗi nghiệp vụ ở bước 07.
- **5. Bản sinh viên sửa:** Em kiểm tra lại các con số trong bảng với những file smoke_*.jtl trong thư mục results/ và giữ bảng này ở mục 9 tách biệt hoàn toàn với số liệu chạy tải chính thức.

---

### Artifact #13 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #13
Tool: Google Antigravity (Gemini)
Thời gian: 15:34:40 01/12/2026
Prompt:
"Đọc JTL và log Stress thực tế để chọn mức VU phù hợp cho soak theo yêu cầu đề. So sánh p95, throughput và lỗi giữa
các bậc tải, tách các lỗi coupon đã biết. Nếu thiếu số liệu CPU/RAM thì nói rõ, không tự kết luận máy còn dư tài nguyên.
Giải thích ngắn gọn mức VU chọn, rồi sinh thêm plan Soak: giữ flow 01–07, mỗi VU một tài khoản, dùng CSV và assertion như các plan đã review. Giữ tải 15 phút, thời gian ramp-up tính riêng, tổng duration phải khớp."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #13)</strong></summary>

### 1. Phân tích Stress thực tế ([stress_20261130_235723.jtl](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/results/stress_20261130_235723.jtl) & [statistics.json](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/reports/stress_20261130_235723/statistics.json))

- **Tổng quan toàn bài (`448.8s`):** `290,810` samples, Throughput trung bình `648.0 req/s`, `Avg = 1.51 ms`, `p95 = 3 ms`, `p99 = 4 ms`, `Max = 143 ms`.
- **Tách lỗi:** Tổng lỗi là `11,216` (`3.86%`), **100% nằm ở `07 POST /api/apply-coupon`** (`11,216 / 41,121` = `27.28%`, đúng tỷ lệ `3/11` ca bug SUT đã biết trong `coupons.csv`: `SAVE10 400k`, `PCT_001 500k`, `SAVE10 300k`). **Lỗi hạ tầng / tải (`01–06`, `5xx`, `SQLITE_BUSY`, timeout) là `0` (`0.00%`)** ở cả 5 bậc.

| Bậc tải (90s/bậc) | Samples | Throughput (req/s) | Avg (ms) | p95 (ms) | p99 (ms) | Max (ms) | Lỗi coupon đã biết | Lỗi hạ tầng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Step 1 — 100 VU (`0–90s`)** | `10,129` | `112.5` | `1.1` | `2` | `4` | `29` | `383` (`3.78%`) | **`0` (`0.00%`)** |
| **Step 2 — 250 VU (`90–180s`)** | `27,202` | `302.2` | `1.1` | `2` | `3` | `9` | `1,042` (`3.83%`) | **`0` (`0.00%`)** |
| **Step 3 — 500 VU (`180–270s`)** | `55,210` | `613.4` | `1.2` | `2` | `4` | `11` | `2,121` (`3.84%`) | **`0` (`0.00%`)** |
| **Step 4 — 750 VU (`270–360s`)** | `85,158` | `946.2` | `1.3` | `3` | `5` | `14` | `3,292` (`3.87%`) | **`0` (`0.00%`)** |
| **Step 5 — 1000 VU (`360–450s`)** | `113,111` | `1,274.0` | `2.0` | `4` | `9` | `143` | `4,378` (`3.87%`) | **`0` (`0.00%`)** |

- **Thiếu số liệu CPU/RAM:** Cả [stress_20261130_235723.jtl](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/results/stress_20261130_235723.jtl) và [stress_20261130_235723.log](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/results/stress_20261130_235723.log) đều **không ghi nhận %CPU hay %RAM** của tiến trình Node.js/JVM. Vì vậy không thể tự kết luận máy còn dư bao nhiêu tài nguyên phần cứng chỉ từ JTL/log — cần đối chiếu với ảnh Task Manager / Resource Monitor bạn đã chụp khi chạy Stress.

---

### 2. Chọn mức VU cho Soak Test: **500 VU**

- **Lý do chọn `500 VU`:**
  - Từ `100` đến `500 VU` (`~613.4 req/s`), `p95` giữ ổn định ở mức `2 ms` và `Max` rất thấp (`11 ms`), `0%` lỗi hạ tầng.
  - Từ `750 VU` trở lên, `p95`/`p99` bắt đầu nhích lên (`3–4 ms` / `5–9 ms`), và tại `1000 VU` xuất hiện đuôi latency tăng vọt (`Max = 143 ms`).
  - Theo yêu cầu đề HW05 (chạy soak/endurance 10–15 phút ở tải duy trì ổn định để tìm ngưỡng phần cứng), mức **500 VU** (cao gấp 10 lần Load và bằng 50% đỉnh Stress) đủ lớn để gây áp lực kéo dài lên `Node.js` heap, `SQLite` I/O và JVM trong **15 phút** mà không gây sốc đột biến ngay từ đầu như `1000 VU`.

---

### 3. Plan Soak đã sinh: [23120393_Soak_20261201.jmx](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/test-plans/23120393_Soak_20261201.jmx)

- **Thông số chính:**
  - **Số VU:** `500` (`${__P(threads,500)}`)
  - **Ramp-up (tính riêng):** `60s` (`${__P(rampup,60)}`)
  - **Thời gian giữ tải:** `900s` (15 phút) → **Tổng `ThreadGroup.duration = 960s`** (`60s + 900s`, khớp đúng thiết kế)
  - **Think-time:** `500 – 1000 ms` trước mỗi request (`UniformRandomTimer`, khớp với tốc độ của Step 3 trong Stress)
  - **Flow & Cơ chế an toàn:** Giữ nguyên flow `01 → 07`, mỗi VU gắn 1 user cố định (`load_0001` → `load_0500`, không modulo, dừng ngay nếu thiếu user), `IfController` bỏ qua `02–07` khi login lỗi, assertion nội dung `01–06` và `JSR223Assertion` theo `coupons.csv` ở `07`.

- **Lệnh chạy (sau khi restart `server.js` + chạy `scripts/seed.js`):**
  - Smoke `1 VU × 1 vòng`:
    ```powershell
    jmeter -n -t test-plans\23120393_Soak_20261201.jmx -Jthreads=1 -Jrampup=1 -Jloops=1 -l results\smoke_soak.jtl
    ```
  - Chạy Soak chính thức (16 phút tổng = 1 phút ramp-up + 15 phút giữ tải, nhớ bật Task Manager/Resource Monitor cùng lúc):
    ```powershell
    jmeter -n -t test-plans\23120393_Soak_20261201.jmx -l results\soak_20261201.jtl -e -o reports\soak_html
    ```

[Bằng chứng đối chiếu: Artifact sinh mới: test-plans/23120393_Soak_20261201.jmx; đối chiếu results/stress_20261130_235723.jtl]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Cấu hình file Soak 500 VU (60 giây tăng tải + 900 giây giữ tải) đã khớp yêu cầu, nhưng ở phần đọc kết quả Stress để chọn tải, AI lại chép con số pct3ResTime = 4 ms trên HTML dashboard làm p99 toàn bài (trong khi tính từ JTL thô ra 6 ms) và lấy mức trung bình 1.274 req/s của cả bậc cuối bao gồm cả lúc đang tăng tải.
- **5. Bản sinh viên sửa:** Em giữ file JMX của bài Soak để chạy thực tế, đồng thời đến lượt #16 em tính lại p99 trực tiếp từ file JTL và tách riêng 30 giây ramp-up khỏi 60 giây giữ tải ở mỗi bậc Stress.

---

### Artifact #14 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #14
Tool: Google Antigravity (Gemini)
Thời gian: 16:08:14 01/12/2026
Prompt:
"Tôi đã chạy soak xong. Đọc JTL và log mới nhất trong results, kiểm tra thời gian chạy, tải thực tế, lỗi và diễn biến latency, throughput theo thời gian. Đối chiếu với Stress để nhận xét mức tải duy trì được. Nếu chưa tìm thấy giới hạn thì nói rõ, không gọi mức đã chạy là ngưỡng tối đa. 

Cập nhật REPORT.md kết quả Load, Stress, Spike và Soak, tách lỗi coupon đã biết khỏi lỗi ngoài dự kiến. 

Thêm link video:
Load: https://youtu.be/gQTHsrr4Ok8
Stress: https://youtu.be/pi9bmDgimvs
Spike: https://youtu.be/_pEEk3_jmkg

Nêu phần bằng chứng còn thiếu, không tự bổ sung số liệu."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #14)</strong></summary>

Đã phân tích xong [soak_20261201_154330.jtl](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/results/soak_20261201_154330.jtl), [soak_20261201_154330.log](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/results/soak_20261201_154330.log) cùng các JTL mới nhất của Load, Spike, Stress và cập nhật đầy đủ vào [REPORT.md](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/REPORT.md).

### Tóm tắt kết quả Soak (`500 VU`, `958.7s` ≈ 16 phút)
- **Tổng samples:** `618,595` | **Throughput trung bình:** `645.2 req/s` (`~665 req/s` phẳng suốt 5 chặng giữ tải từ giây `60` đến `958.7`).
- **Latency:** `Avg = 1.09 ms`, `p95 = 2 ms`, `p99 = 3 ms`, `Max = 190 ms` *(chặng cuối `780–958.7s` có `Avg` nhích từ `0.95 → 1.43 ms`, `p95` từ `2 → 3 ms`, `Max` lên `190 ms`)*.
- **Tách lỗi:** `24,043` lỗi (`3.89%`) đều là **lỗi coupon đã biết ở Bước `07`**, **lỗi ngoài dự kiến / hạ tầng = `0` (`0.00%`)**. Log không có `ERROR`/`WARN` runtime.
- **Đối chiếu Stress & Kết luận ngưỡng:** Cả Stress (`1000 VU`) và Soak (`500 VU`, 15 phút giữ tải) đều **chưa chạm ngưỡng lỗi hay suy giảm throughput** (`0%` lỗi hạ tầng), nên **không kết luận `500 VU` hay `1000 VU` là ngưỡng tối đa** — chỉ xác nhận hệ thống duy trì ổn định `500 VU` (`~665 req/s`) trong 15 phút.

### Các mục đã bổ sung vào [REPORT.md](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/REPORT.md)
- **Mục 10:** Bảng tổng hợp 4 kịch bản (`Load`, `Stress`, `Spike`, `Soak`), diễn biến từng pha Spike và từng chặng 3 phút của Soak, tách rõ lỗi coupon đã biết khỏi lỗi ngoài dự kiến.
- **Mục 11:** 3 link video demo (Load, Stress, Spike).
- **Mục 12:** Liệt kê rõ các bằng chứng & hạng mục còn thiếu (video Soak, `soak_dashboard.png`, chuỗi CPU/RAM liên tục suốt Soak, thông số SSD/HDD, kịch bản test riêng cho `lockout_users.csv`, và các phần Task 2 / Task 3 / AI Audit / AI Critique / Git log / GitHub Issues).

[Bằng chứng đối chiếu: Artifact cập nhật: REPORT.md (Mục 10–12); đối chiếu results/soak_20261201_154330.jtl, screenshots/soak_resources.png]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Phần nhận xét bài Soak đã phản ánh đúng việc hệ thống chạy ổn định suốt 15 phút giữ tải mà chưa chạm ngưỡng gãy, nhưng bảng tổng hợp vẫn để p99 của Stress là 4 ms và liệt kê thừa việc phải quay thêm video riêng cho bài Soak.
- **5. Bản sinh viên sửa:** Em chỉnh lại phần tổng hợp theo đúng quy định của đề (video demo cho 3 kịch bản chính tối thiểu 6 phút, chỉ xử lý lockout nếu thực tế bị khóa) và cập nhật lại p99 Stress thành 6 ms theo số liệu tính từ JTL.

---

### Artifact #15 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #15
Tool: Google Antigravity (Gemini)
Thời gian: 16:49:40 01/12/2026
Prompt:
"Giờ phân tích kết quả các bài Load, Stress, Spike và Soak từ JTL trong results. Dùng đúng các lần chạy chính thức đã ghi trong REPORT.md, không gộp smoke hay lần chạy lại.

Giải thích các chỉ số rồi so sánh throughput, thời gian phản hồi, p95, p99 và tỷ lệ lỗi giữa các bài và nhóm endpoint. Ghi rõ đơn vị và số liệu lấy từ file nào để tôi kiểm tra.

Phân biệt ca 400 mong đợi, bug coupon đã biết và lỗi ngoài dự kiến, đừng quy tất cả lỗi thành do tải. Trước mắt phân tích số liệu thôi, chưa đề xuất tối ưu."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #15)</strong></summary>

Dưới đây là phân tích số liệu chi tiết từ **4 file JTL chính thức** đã ghi trong [REPORT.md](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/REPORT.md) (không gộp các lần smoke hay lần Load cũ `load_20261130_233712.jtl`):
- **Load:** [load_20261201_152516.jtl](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/results/load_20261201_152516.jtl)
- **Stress:** [stress_20261130_235723.jtl](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/results/stress_20261130_235723.jtl)
- **Spike:** [spike_20261201_145435.jtl](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/results/spike_20261201_145435.jtl)
- **Soak:** [soak_20261201_154330.jtl](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/results/soak_20261201_154330.jtl)

---

### 1. Giải thích các chỉ số & Quy ước đơn vị

- **Samples (request):** Tổng số HTTP request đã gửi và ghi nhận trong `.jtl`.
- **Throughput (`req/s`):** Số request xử lý trung bình mỗi giây (`Samples / Thời gian chạy thực tế (s)`).
- **Avg / Mean (`ms`):** Thời gian phản hồi trung bình (từ lúc gửi request đến khi nhận xong byte cuối).
- **p95 (`ms`):** Ngưỡng thời gian phản hồi mà **95%** số request hoàn thành nhanh hơn hoặc bằng mức đó (phản ánh trải nghiệm của đại đa số người dùng, loại bỏ 5% ngoại lệ chậm nhất).
- **p99 (`ms`):** Ngưỡng thời gian phản hồi mà **99%** số request hoàn thành nhanh hơn hoặc bằng mức đó (nhạy với hiện tượng nghẽn đuôi / GC / lock).
- **Max (`ms`):** Thời gian phản hồi chậm nhất ghi nhận được trong cả bài chạy.
- **Error Rate (`%`):** Tỷ lệ sample bị JMeter đánh dấu `success = false`. Trong bài này cần tách rõ thành 3 loại (xem mục 4) để không quy nhầm lỗi chức năng cố định thành lỗi do tải.

---

### 2. So sánh tổng thể giữa 4 bài

| Kịch bản | Nguồn JTL | Thời gian thực tế (`s`) | Tổng Samples | Throughput (`req/s`) | Avg (`ms`) | p95 (`ms`) | p99 (`ms`) | Max (`ms`) | Tổng Fail (`%`) | Lỗi ngoài dự kiến |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Load** (`50 VU`) | `load_20261201_152516.jtl` | `357.8` | `10,992` | `30.7` | `1.19` | `2` | `3` | `31` | `423` (`3.85%`) | **`0` (`0.00%`)** |
| **Spike** (`20→300→20 VU`) | `spike_20261201_145435.jtl` | `208.6` | `50,236` | `240.8` *(đỉnh `715.3`)* | `1.05` | `2` | `3` | `29` | `1,921` (`3.82%`) | **`0` (`0.00%`)** |
| **Soak** (`500 VU`, 15m giữ) | `soak_20261201_154330.jtl` | `958.7` | `618,595` | `645.2` *(giữ tải `~665`)* | `1.09` | `2` | `3` | `190` | `24,043` (`3.89%`) | **`0` (`0.00%`)** |
| **Stress** (`100→1000 VU`) | `stress_20261130_235723.jtl` | `448.8` | `290,810` | `648.0` *(đỉnh `1,274.0`)* | `1.51` | `3` | `4` | `143` | `11,216` (`3.86%`) | **`0` (`0.00%`)** |

**Nhận xét so sánh giữa các bài:**
- **Throughput:** Tăng gần như tuyến tính theo số VU và tốc độ think-time — từ `30.7 req/s` (Load `50 VU`) lên `645.2 req/s` (Soak `500 VU`), `715.3 req/s` ở pha đỉnh Spike (`300 VU`, think-time `300–500 ms`), và đạt `1,274.0 req/s` ở bậc cao nhất của Stress (`1000 VU`).
- **Latency (`Avg`, `p95`, `p99`):** Rất thấp và đồng đều trên cả 4 bài (`Avg` từ `1.05–1.51 ms`, `p95` giữ ở `2–3 ms`, `p99` giữ ở `3–4 ms`). Chỉ có **Stress** nhích nhẹ ở mức tổng thể (`p95 = 3 ms`, `p99 = 4 ms`) do bậc `750–1000 VU` (`Avg = 2.0 ms`, `p95 = 4 ms`, `p99 = 9 ms` ở Step 5).
- **Độ trễ cực đại (`Max`):** Ở Load (`31 ms`) và Spike (`29 ms`) rất nhỏ; trong khi Stress (`143 ms` tại `1000 VU`) và Soak (`190 ms` tại chặng cuối `780–958.7s`) xuất hiện các gai trễ cục bộ (tail latency spike) nhưng tần suất rất thấp nên chưa kéo `p95`/`p99` tăng mạnh.

---

### 3. So sánh theo 3 nhóm Endpoint & từng Endpoint (`01–07`)

*(Quy ước nhóm theo [REPORT.md](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/REPORT.md): **Auth-heavy** = `01`, `02`; **Read-heavy** = `03`, `04`, `05`; **Transactional** = `06`, `07`).*

#### 3.1. Theo 3 nhóm Endpoint

| Nhóm Endpoint | Bài chạy | Samples | Throughput (`req/s`) | Avg (`ms`) | p95 (`ms`) | p99 (`ms`) | Max (`ms`) | Fail (`%`) |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| **Auth-heavy** (`01`, `02`) | Load | `3,169` | `8.86` | `1.12` | `2` | `3` | `31` | `0` (`0.00%`) |
| | Spike | `14,573` | `69.87` | `0.99` | `2` | `3` | `29` | `0` (`0.00%`) |
| | Soak | `177,099` | `184.73` | `1.03` | `2` | `3` | `159` | `0` (`0.00%`) |
| | Stress | `83,811` | `186.75` | `1.46` | `3` | `6` | `116` | `0` (`0.00%`) |
| **Read-heavy** (`03`, `04`, `05`) | Load | `4,716` | `13.18` | `1.22` | `2` | `3` | `18` | `0` (`0.00%`) |
| | Spike | `21,532` | `103.23` | `1.08` | `2` | `3` | `13` | `0` (`0.00%`) |
| | Soak | `265,112` | `276.53` | `1.14` | `2` | `3` | `149` | `0` (`0.00%`) |
| | Stress | `124,629` | `277.70` | `1.51` | `3` | `6` | `100` | `0` (`0.00%`) |
| **Transactional** (`06`, `07`) | Load | `3,107` | `8.68` | `1.20` | `2` | `5` | `7` | `423` (`13.61%`) |
| | Spike | `14,131` | `67.75` | `1.05` | `2` | `4` | `12` | `1,921` (`13.59%`) |
| | Soak | `176,384` | `183.98` | `1.07` | `2` | `4` | `190` | `24,043` (`13.63%`) |
| | Stress | `82,370` | `183.54` | `1.57` | `4` | `7` | `143` | `11,216` (`13.62%`) |

#### 3.2. Chi tiết từng Endpoint (trích từ 4 file `.jtl`)

- **Nhanh nhất ở mọi bài:** `03 GET /api/categories` (`Avg = 0.80–1.24 ms`, `p95 = 2–3 ms`, `0%` lỗi) vì bảng `categories` chỉ có 50 dòng, không qua `authenticateToken`.
- **Nhóm đọc có token (`04 GET /api/coupons`, `05 GET /api/orders/my-orders`):** `Avg` cao hơn nhẹ (`1.22–1.66 ms`) so với `02 GET /api/users/me` (`0.92–1.38 ms`) do `04` trả về toàn bộ 100 coupon và `05` trả về 5–6 order/user.
- **Nhóm ghi (`01 POST /api/login`, `06 PUT /api/users/me`):** Dù đều `UPDATE` bảng `users` trong SQLite, cả hai vẫn giữ `p95 = 2–3 ms`, `p99 = 3–6 ms` và **`0` lỗi `SQLITE_BUSY`** trên cả 4 bài.
- **Bước `07 POST /api/apply-coupon`:** Ở Stress có `p95 = 4 ms`, `p99 = 8 ms`, `Max = 143 ms` — chậm hơn nhẹ các endpoint khác nhưng chênh lệch tuyệt đối chỉ ở mức vài mili-giây.

---

### 4. Phân tách 3 loại kết quả ở Bước `07` & Tỷ lệ lỗi thực chất

Tỷ lệ lỗi `~3.82% – 3.89%` toàn bài (tương đương `~13.59% – 13.63%` ở nhóm Transactional và `~27.26% – 27.33%` tại riêng `07 POST /api/apply-coupon`) **không phải lỗi do tải**. Phân tách trực tiếp từ 4 file `.jtl` cho thấy:

| Phân loại kết quả tại `07 POST /api/apply-coupon` | Load (`n=1,548`) | Spike (`n=7,048`) | Stress (`n=41,121`) | Soak (`n=88,155`) | Giải thích |
|---|---:|---:|---:|---:|---|
| **1. Pass `HTTP 200` (hợp lệ)** | `564` (`36.43%`) | `2,563` (`36.36%`) | `14,951` (`36.36%`) | `32,055` (`36.36%`) | 4/11 dòng `coupons.csv` (`FIX_001..003`, `BIGBUY`), khớp lý thuyết `36.36%`. |
| **2. Pass `HTTP 400` mong đợi** | `561` (`36.24%`) | `2,564` (`36.38%`) | `14,954` (`36.37%`) | `32,057` (`36.36%`) | 4/11 dòng `coupons.csv` (`EXHAUST_01`, `EXPIRED`, `EXP_001`, `FIX_001 150k`). SUT trả `HTTP 400` đúng thông báo lỗi và `JSR223Assertion` đánh dấu **`success = true`**. |
| **3. Fail do bug coupon đã biết** | `423` (`27.33%`) | `1,921` (`27.26%`) | `11,216` (`27.28%`) | `24,043` (`27.27%`) | Đúng 3/11 dòng `coupons.csv` (`27.27%`): `SAVE10 400k`, `PCT_001 500k` (sai công thức `%`) và `SAVE10 300k` (sai biên `>` thay vì `>=`). |
| **4. Lỗi ngoài dự kiến / do tải** | **`0`** (`0.00%`) | **`0`** (`0.00%`) | **`0`** (`0.00%`) | **`0`** (`0.00%`) | Toàn bộ `01–06` và các ca hợp lệ của `07` không có bất kỳ lỗi `5xx`, `SQLITE_BUSY`, timeout hay `401`/`403` nào. |

**Kết luận số liệu:** Tỷ lệ lỗi cố định `~3.85%` không hề tăng lên khi tải tăng từ `50 VU` (Load) lên `300 VU` (Spike), `500 VU` (Soak 15 phút), hay `1000 VU` (Stress) — chứng minh đây hoàn toàn là 3 ca bug chức năng đã biết trong `coupons.csv`, **không phải lỗi suy giảm hiệu năng do tải**.

[Bằng chứng đối chiếu: Đối chiếu 4 file JTL chính thức: results/load_20261201_152516.jtl, stress_20261130_235723.jtl, spike_20261201_145435.jtl, soak_20261201_154330.jtl]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Cách chia 4 nhóm kết quả ở bước 07 đã rõ ràng, nhưng bản phân tích vẫn lặp lại con số p99 = 4 ms của Stress, gọi 1.274 req/s là mức giữ tải ở 1.000 VU, suy đoán nguyên nhân nhanh chậm khi chưa có số đo CPU/IO chi tiết và kết luận lỗi coupon chỉ dựa vào tỷ lệ phần trăm gần giống nhau giữa các bài.
- **5. Bản sinh viên sửa:** Sang lượt #16, em tính lại phân vị theo công thức nearest-rank trên mảng elapsed của JTL, tách cửa sổ ramp-up với hold, chuyển các phỏng đoán nguyên nhân sang dạng giả thuyết và lọc lỗi dựa trực tiếp trên cột failureMessage.

---

### Artifact #16 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #16
Tool: Google Antigravity (Gemini)
Thời gian: 16:55:33 01/12/2026
Prompt:
"JTL thấy p99 toàn bài Stress là 6 ms, không phải 4 ms. Kiểm tra lại và nêu cách tính percentile.

Mức 1274 req/s là trung bình đoạn cuối có cả ramp-up, đừng gọi là throughput đỉnh hay mức giữ cố định 1000 VU.
Tách rõ cửa sổ tăng tải và giữ tải, ghi mốc thời gian dùng.

Các giải thích endpoint nhanh/chậm do số dòng hoặc payload chỉ nên ghi là giả thuyết. Kết luận lỗi coupon phải dựa trên failureMessage, không chỉ vì tỷ lệ lỗi gần như không đổi."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #16)</strong></summary>

Bạn kiểm tra rất chính xác — dưới đây là phần đối chiếu lại trực tiếp từ [stress_20261130_235723.jtl](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/results/stress_20261130_235723.jtl) và làm rõ các điểm cần đính chính:

---

### 1. Đính chính `p99` toàn bài Stress (`6 ms`, không phải `4 ms`) & Cách tính Percentile

- **Số liệu chính xác từ JTL thô (`290,810` samples):**
  - Tính theo phương pháp **nearest-rank trên toàn bộ mảng `elapsed` đã sắp xếp tăng dần** (`sorted[Math.floor(n * q)]` và `sorted[Math.ceil(n * q) - 1]`):
    - **`p90 = 3 ms`**
    - **`p95 = 3 ms`**
    - **`p99 = 6 ms`** *(cả `floor(290810 * 0.99)` và `ceil(290810 * 0.99) - 1` đều cho **`6 ms`**)*
- **Lý do trước đó ghi `4 ms`:** Con số `4.0 ms` là lấy từ `pct3ResTime` trong [statistics.json](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/reports/stress_20261130_235723/statistics.json) của JMeter HTML Dashboard. Bộ sinh Dashboard của JMeter mặc định dùng bộ ước lượng phân vị theo cửa sổ trượt (windowed/streaming quantile estimator) thay vì giữ toàn bộ `290,810` mẫu trong RAM, nên khi phần đuôi latency tăng ở cuối bài (`750–1000 VU`), giá trị ước lượng của Dashboard bị thấp hơn giá trị chính xác (`6 ms`) tính trực tiếp trên toàn bộ `.jtl` thô.

---

### 2. Tách riêng cửa sổ Ramp-up và Giữ tải theo mốc thời gian (Stress)

Mốc `t = 0s` tính từ `timeStamp` nhỏ nhất trong `stress_20261130_235723.jtl`, kết thúc tại `t = 448.8s`. Con số `1,274.0 req/s` trước đó là trung bình gộp cả đoạn `360–448.8s` (gồm cả `30s` ramp-up lẫn `58.8s` giữ tải). Khi tách riêng:

| Bậc | Cửa sổ Ramp-up (mốc `s`) | Throughput Ramp (`req/s`) | Avg / p95 / p99 / Max Ramp (`ms`) | Cửa sổ Giữ tải (mốc `s`) | Throughput Hold (`req/s`) | Avg / p95 / p99 / Max Hold (`ms`) |
|---|---|---:|---|---|---:|---|
| **Step 1 (`100 VU`)** | `0 – 30s` | `71.9` | `1.50 / 4 / 6 / 29` | `30 – 90s` | **`132.8`** | `1.02 / 2 / 2 / 7` |
| **Step 2 (`250 VU`)** | `90 – 120s` | `240.5` | `1.06 / 2 / 5 / 9` | `120 – 180s` | **`333.1`** | `1.05 / 2 / 3 / 9` |
| **Step 3 (`500 VU`)** | `180 – 210s` | `511.8` | `1.18 / 2 / 5 / 7` | `210 – 270s` | **`664.3`** | `1.21 / 3 / 4 / 11` |
| **Step 4 (`750 VU`)** | `270 – 300s` | `840.9` | `1.26 / 3 / 5 / 14` | `300 – 360s` | **`998.8`** | `1.34 / 3 / 5 / 13` |
| **Step 5 (`1000 VU`)** | `360 – 390s` | `1,172.9` | `2.34 / 5 / 13 / 143` | `390 – 448.8s` | **`1,325.5`** | `1.79 / 4 / 8 / 47` |

- **Điểm đáng chú ý khi tách cửa sổ:** Gai `Max = 143 ms` và `p99 = 13 ms` ở Step 5 thực chất xuất hiện trong **pha ramp-up (`360–390s`)** khi khởi tạo thêm 250 thread mới; khi bước vào **pha giữ cố định `1000 VU` (`390–448.8s`)**, throughput ổn định ở **`1,325.5 req/s`**, `p99` giảm còn `8 ms` và `Max` là `47 ms`.

---

### 3. Giả thuyết về chênh lệch giữa các Endpoint & Căn cứ `failureMessage`

- **Về chênh lệch latency giữa các endpoint:** Việc `03 GET /api/categories` nhanh hơn (`Avg = 0.80–1.24 ms`) so với `04 GET /api/coupons` (`1.22–1.66 ms`) hay `05 GET /api/orders/my-orders` (`1.23–1.64 ms`) **chỉ là giả thuyết hợp lý** (có thể liên quan đến việc không qua `authenticateToken` và kích thước payload/số dòng trả về), vì `.jtl` không đo riêng thời gian thực thi bên trong Node.js hay SQLite query.
- **Căn cứ kết luận lỗi coupon (dựa trực tiếp trên `failureMessage` trong `.jtl`):**
  - Toàn bộ `11,216` sample `success = false` trong `stress_20261130_235723.jtl` đều thuộc `07 POST /api/apply-coupon` và rơi chính xác vào **2 chuỗi `failureMessage`**:
    1. `7,477` dòng bắt đầu bằng `Case [valid_percent] expected discount=..., final=... but got discount=-..., final=...` (lỗi công thức `%` ở `SAVE10 400k` và `PCT_001 500k`).
    2. `3,739` dòng bắt đầu bằng `Case [min_amount_boundary] expected HTTP 200 but got 400 | body: {"error":"Đơn hàng chưa đủ giá trị tối thiểu 300,000 ₫ để áp dụng mã này"}` (lỗi biên `>` thay vì `>=` ở `SAVE10 300k`).
  - Không ghi nhận bất kỳ `failureMessage` nào khác (`0` lỗi kết nối, `0` timeout, `0` HTTP `5xx`).

[Bằng chứng đối chiếu: Đối chiếu chi tiết: results/stress_20261130_235723.jtl]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Số liệu Stress đã ra đúng p99 = 6 ms và thông lượng lúc giữ đủ 1.000 VU đạt 1.325,5 req/s. Tuy vậy, đoạn giải thích vì sao HTML dashboard của JMeter hiển thị 4,0 ms vẫn mang tính đoán mò do chưa kiểm tra thuật toán ước lượng cửa sổ trượt bên trong JMeter.
- **5. Bản sinh viên sửa:** Ở lượt #17, em giữ con số p99 = 6 ms tính chính xác từ toàn bộ 290.810 dòng JTL, ghi nhận con số 4,0 ms của dashboard để phân biệt nguồn số liệu và bỏ đoạn suy đoán cơ chế nội bộ chưa kiểm chứng.

---

### Artifact #17 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #17
Tool: Google Antigravity (Gemini)
Thời gian: 17:01:36 01/12/2026
Prompt:
"Chốt p99 từ JTL là 6 ms. Còn lý do Dashboard ra 4 ms thì kiểm chứng lại, chưa có căn cứ thì đừng khẳng định.

Giờ đề xuất ngưỡng p95, tỷ lệ lỗi dựa trên kết quả đã chạy và giải thích ngắn gọn. Sau đó đề xuất tối ưu, đối chiếu với code xem cái nào thực sự áp dụng được. Chưa sửa code."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #17)</strong></summary>

### 1. Chốt `p99` Stress & Đề xuất ngưỡng SLA

- **Chốt `p99` toàn bài Stress:** **`6 ms`** (tính trực tiếp từ [stress_20261130_235723.jtl](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/results/stress_20261130_235723.jtl)). Còn chênh lệch với giá trị `4.0 ms` trong [statistics.json](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/reports/stress_20261130_235723/statistics.json) của Dashboard được ghi nhận là **khác biệt chưa rõ nguyên nhân** (chưa kiểm chứng thuật toán nội bộ của JMeter Dashboard nên không khẳng định).

#### Ngưỡng đề xuất (cho môi trường localhost hiện tại)

| Chỉ số | Load (`50 VU`) & Soak (`500 VU`) | Stress (`1000 VU`) & Spike (`300 VU`) | Giải thích ngắn gọn |
|---|---|---|---|
| **Ngưỡng `p95`** | **Cảnh báo:** `> 10 ms`<br>**Fail SLA:** `> 20 ms` | **Cảnh báo:** `> 25 ms`<br>**Fail SLA:** `> 50 ms` | Thực tế Load/Soak đạt `p95 = 2–3 ms`, Stress/Spike đạt `2–5 ms`. Đặt biên `10–20 ms` (tải ổn định) và `25–50 ms` (tải đỉnh/sốc) để tránh báo động giả do dao động OS/GC trên máy đơn, nhưng vẫn bắt được suy giảm rõ rệt. *(Nếu triển khai qua mạng thật, cần cộng thêm RTT mạng).* |
| **Tỷ lệ lỗi hạ tầng** (`5xx`, `SQLITE_BUSY`, timeout, `01–06` fail) | **`0%`** | **`< 1%`** | Cả 4 bài thực tế đều đạt **`0.00%`** lỗi hạ tầng; chỉ cho phép biên nhỏ `< 1%` khi ép tải đột biến ở Stress/Spike. |
| **Lỗi nghiệp vụ coupon (`07`)** | **Tách riêng** (không tính vào lỗi hạ tầng) | **Tách riêng** | 3/11 ca trong `coupons.csv` cố tình giữ assertion đúng nghiệp vụ để bắt bug SUT (`~3.85%` toàn bài), không gộp vào ngưỡng lỗi hiệu năng. |

---

### 2. Đề xuất tối ưu & Đối chiếu khả năng áp dụng với code SUT (chưa sửa code)

| Đề xuất tối ưu | Đối chiếu với [server.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js) & [database.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/database.js) | Đánh giá |
|---|---|---|
| **1. Thêm Database Index** (`users(email)`, `orders(user_id)`, `coupon_usage(coupon_id, user_id)`) | `database.js:29-81` mới có `PRIMARY KEY(id)` và `UNIQUE(coupons.code)`. Các truy vấn `WHERE email = ?` (`01`), `WHERE user_id = ?` (`05`, đang có `11,000` dòng), `WHERE coupon_id = ? AND user_id = ?` (`07`) đều chưa có index. | **Áp dụng được** — giảm quét toàn bảng khi dữ liệu lớn dần. |
| **2. Bật SQLite WAL mode (`PRAGMA journal_mode = WAL;`) + `busy_timeout`** | `database.js:5-11` mở `sqlite3.Database` ở chế độ mặc định (chưa bật WAL). | **Áp dụng được** — giảm tranh chấp đọc/ghi đồng thời khi có tải `UPDATE`/`INSERT` cao hơn, dù ở mức tải đã đo hiện tại chưa xảy ra `SQLITE_BUSY`. |
| **3. Bỏ `SELECT *` & thêm phân trang cho danh sách (`02`, `04`, `05`)** | `01`/`02` (`server.js:35, 113`) đang `SELECT *` (trả cả `password`, `reset_token`); `04` (`L357`) và `05` (`L313`) trả toàn bộ bảng không `LIMIT`. | **Áp dụng được** — giảm kích thước JSON và lộ dữ liệu thừa; cần giữ tương thích với `frontend-web` nếu thêm phân trang. |
| **4. Dùng Connection Pool cho SQLite** | `database.js:1, 5` dùng `sqlite3` (CSDL nhúng dạng file local, không phải client-server TCP). | **Không phù hợp** — SQLite không dùng pool kết nối kiểu MySQL/Postgres; mở nhiều kết nối ghi song song vào 1 file dễ gây `SQLITE_BUSY` hơn. |
| **5. Cache in-memory / Redis cho `03 GET /api/categories`** | `categories` chỉ có 50 dòng, thực tế đã đạt `Avg = 0.80–1.24 ms`, `p95 = 2–3 ms`. | **Không cần thiết lúc này** — thêm độ phức tạp đồng bộ cache khi `POST/PUT/DELETE /api/categories` (`server.js:249-278`) trong khi hiệu năng hiện tại không nghẽn ở đây. |
| **6. Sửa công thức `%` và dấu `>=` ở `07 POST /api/apply-coupon`** | `server.js:379, 400, 420`. | **Áp dụng được (nhưng là sửa bug chức năng, không phải tối ưu hiệu năng)**. |

[Bằng chứng đối chiếu: Đối chiếu mã nguồn & kết quả đo: server.js, database.js, JTL 4 bài]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Trong phần đề xuất ngưỡng và tối ưu, AI tự gọi luôn các mốc tham khảo trên máy cá nhân là SLA, gộp mọi lỗi ở bước 01–06 thành lỗi hạ tầng, nhầm rằng API 02 và 05 quét toàn bộ bảng dữ liệu, đồng thời khẳng định bật SQLite WAL hoặc cộng thêm RTT là suy ra được hiệu năng trên mạng thật.
- **5. Bản sinh viên sửa:** Sang lượt #18, em đổi lại thành mức mục tiêu đề xuất kèm công thức và cửa sổ đo cụ thể, đối chiếu lại câu lệnh SQL thực tế của bước 02 và 05 trong server.js, và đánh giá lại WAL cũng như connection pool bám sát việc code hiện chỉ mở 1 kết nối SQLite duy nhất.

---

### Artifact #18 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #18
Tool: Google Antigravity (Gemini)
Thời gian: 17:08:58 01/12/2026
Prompt:
"Các ngưỡng p95 và 1% lỗi là mục tiêu đề xuất thôi, chưa có căn cứ gọi là SLA hay khẳng định tránh báo động giả. Ghi rõ cửa sổ đo và cách tính tỷ lệ lỗi.

01–06 fail không mặc định là lỗi hạ tầng. 02 trả một user nên không phân trang, 05 chỉ trả đơn của
user hiện tại, không phải toàn bộ bảng orders.

WAL/busy_timeout và connection pool chỉ đánh giá theo kiến trúc một connection hiện tại, chưa đo thì đừng khẳng định hiệu quả hoặc nói SQLite không thể dùng pool. Qua mạng thật cũng cần đo lại, không chỉ cộng RTT.

Sửa bảng để tách rõ: căn cứ từ code, lợi ích dự kiến và điều cần kiểm chứng. Chưa sửa SUT."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #18)</strong></summary>

Đã chỉnh lại phần đề xuất ngưỡng mục tiêu và bảng đối chiếu tối ưu theo đúng phản biện của bạn (chưa sửa code SUT):

---

### 1. Mục tiêu đề xuất cho `p95` và Tỷ lệ lỗi (môi trường localhost hiện tại)

*(Đây là **mục tiêu đề xuất** dựa trên dữ liệu đã chạy, chưa phải SLA chính thức. Nếu triển khai qua mạng thật, cần **đo lại thực nghiệm** trên môi trường đó thay vì chỉ cộng RTT).*

- **Cửa sổ đo & Cách tính:**
  - **Cửa sổ đo:** Tính trên toàn bài đối với **Load** (`357.8s`) và **Soak** (`958.7s`); hoặc tính riêng theo từng cửa sổ giữ tải ở **Stress** (`60s/bậc`) và từng pha ở **Spike** (`60s` đỉnh, `90s` hồi phục).
  - **Cách tính tỷ lệ lỗi:** `(Số sample lỗi thuộc nhóm đang xét / Tổng số sample trong cửa sổ đo) × 100%`.
  - **Phân loại lỗi:** Tách rõ **lỗi hệ thống/kết nối** (`HTTP 5xx`, `SQLITE_BUSY`, timeout, `ECONNREFUSED`), **lỗi xác thực/dữ liệu ngoài dự kiến** (ví dụ `01–06` trả `4xx` hoặc fail assertion nội dung), và **3 ca bug coupon đã biết ở `07`** (`valid_percent`, `min_amount_boundary`).

| Chỉ số | Load (`50 VU`) & Soak (`500 VU`) | Stress (`100–1000 VU`) & Spike (`20→300→20 VU`) | Căn cứ từ số liệu đã chạy |
|---|---|---|---|
| **Mục tiêu `p95`** | Cảnh báo `> 10 ms` / Vượt ngưỡng `> 20 ms` | Cảnh báo `> 25 ms` / Vượt ngưỡng `> 50 ms` | Thực tế đạt `p95 = 2–3 ms` (Load/Soak) và `2–5 ms` (Stress/Spike). *(Chưa kiểm chứng mức dao động dài hạn để gọi là ngưỡng chống báo động giả).* |
| **Tỷ lệ lỗi hệ thống/kết nối & lỗi `01–06` ngoài dự kiến** | **`0%`** | **`< 1%`** | Cả 4 bài thực tế đều ghi nhận **`0` lỗi (`0.00%`)** ngoài 3 ca bug coupon đã biết ở `07`. |
| **Lỗi coupon đã biết (`07`)** | Theo dõi tách riêng | Theo dõi tách riêng | Cố định theo 3/11 ca trong `coupons.csv` (`~3.85%` toàn bài). |

---

### 2. Đề xuất tối ưu đối chiếu với [server.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/server.js) và [database.js](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/eshop-sut/backend/database.js) (chưa sửa code)

| Đề xuất | Căn cứ từ code | Lợi ích dự kiến | Điều cần kiểm chứng |
|---|---|---|---|
| **1. Thêm Index** (`users(email)`, `orders(user_id)`, `coupon_usage(coupon_id, user_id)`) | `database.js:29-81` mới có `PRIMARY KEY(id)` và `UNIQUE(coupons.code)`; chưa có index cho các cột lọc trong `01`, `05`, `07`. | Giảm quét toàn bảng khi số dòng `users`, `orders`, `coupon_usage` tăng lớn. | Đo lại `p95`/`p99` của `01`, `05`, `07` khi DB lớn hơn hiện tại (`> 11k` orders), vì ở tải hiện tại `p95` đã là `2–4 ms`. |
| **2. Bật `PRAGMA journal_mode = WAL` & `busy_timeout`** | `database.js:5-11` mở **1 connection `sqlite3.Database`** duy nhất với mode mặc định, chưa cấu hình WAL hay `busy_timeout`. | Trong kiến trúc 1 connection hiện tại, WAL giúp tách luồng đọc/ghi tốt hơn ở tầng SQLite và `busy_timeout` giảm lỗi tức thời nếu có xung đột file lock. | Chưa đo được tác động thực tế vì 4 bài vừa qua có `0` lỗi `SQLITE_BUSY`; cần benchmark lại với kịch bản ghi nặng hơn (`checkout`, `register`). |
| **3. Bỏ `SELECT *` ở `01`, `02` và giới hạn dữ liệu ở `04`, `05`** | • `01` (`server.js:35`) & `02` (`L113`): `db.get("SELECT * FROM users ...")` trả 1 user nhưng lộ cả `password`, `reset_token` (không liên quan phân trang).<br>• `04` (`L357`): đọc toàn bộ bảng `coupons` không `LIMIT`.<br>• `05` (`L313`): chỉ đọc đơn của `req.user.id` (`WHERE user_id = ?`), hiện `5–6` đơn/user. | Giảm dung lượng JSON và tránh trả thừa cột nhạy cảm ở `01`/`02`; tránh payload phình to ở `04` (hoặc ở `05` nếu 1 user tích lũy rất nhiều đơn). | Kiểm tra tương thích với `frontend-web` trước khi bỏ field hoặc thêm phân trang cho `04`/`05`. |
| **4. Áp dụng Connection Pool** | `database.js:5` chỉ khởi tạo **1 instance `sqlite3.Database`** dùng chung cho toàn bộ Express app trong 1 tiến trình Node.js. | Theo kiến trúc 1 connection hiện tại của SUT, việc thay bằng pool kết nối kiểu client-server không khớp cách `database.js` đang mở file SQLite. | Nếu muốn đánh giá mô hình nhiều connection đọc cho SQLite, cần dựng thử nghiệm đo đạc riêng (so sánh `p95` và tỷ lệ `SQLITE_BUSY`), không suy đoán trước kết quả. |
| **5. Cache in-memory / Redis cho `03 GET /api/categories`** | `03` (`server.js:243-247`) đọc 50 dòng bảng `categories`, thực tế `Avg = 0.80–1.24 ms`. | Giảm truy vấn SQLite cho endpoint đọc danh mục. | Cân nhắc chi phí đồng bộ/xóa cache khi `POST/PUT/DELETE /api/categories` (`L249-278`) vì endpoint này hiện không phải điểm nghẽn. |
| **6. Sửa bug `07 POST /api/apply-coupon`** (`>=` và công thức `%`) | `server.js:379, 400, 420`. | Sửa đúng kết quả tính giảm giá và điều kiện biên (lỗi chức năng, không phải tối ưu hiệu năng). | Chạy lại bộ test `coupons.csv` sau khi sửa để xác nhận 11/11 ca pass. |

[Bằng chứng đối chiếu: Bản chỉnh sửa mục tiêu p95 & bảng đối chiếu tối ưu]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Bảng đánh giá đã sát với mã nguồn hơn nhưng câu nhận xét về WAL vẫn viết theo hướng chắc chắn cải thiện đọc/ghi đồng thời dù chưa chạy đo thử; ngoài ra pha đỉnh của bài Spike (60–120 giây) bị ghi nhầm thành 60 giây giữ đủ 300 VU trong khi thực tế mất 5 giây đầu để tăng tải.
- **5. Bản sinh viên sửa:** Ở lượt #19, em sửa lại mô tả pha Spike thành 5 giây tăng tải + 55 giây giữ đỉnh 300 VU, tính tỷ lệ lỗi ngoài dự kiến trên toàn bộ các bước 01–07 và phân loại rạch ròi từng đề xuất tối ưu thành khả thi, chưa đủ căn cứ hoặc sửa lỗi chức năng.

---

### Artifact #19 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #19
Tool: Google Antigravity (Gemini)
Thời gian: 17:13:34 01/12/2026
Prompt:
"Chốt phần Task 2 vào REPORT.md, gồm phân tích số liệu đã sửa, ngưỡng đề xuất và bằng chứng tôi đã review các nhận định sai.

Sửa câu WAL: với một connection hiện tại chưa có căn cứ khẳng định giúp đọc/ghi đồng thời tốt hơn. busy_timeout
chỉ cho phép chờ khóa, có thể làm tăng latency.

Thêm cột đánh giá từng đề xuất: khả thi, chưa có căn cứ cho SUT hiện tại hoặc sửa chức năng; giải thích ngắn gọn.
Ca bằng ngưỡng vẫn ghi là giả định nghiệp vụ.

Ghi đúng cửa sổ đo: pha Spike 60–120s gồm 5s tăng tải, không phải 60s giữ đủ 300 VU. Các lỗi ngoài dự kiến phải
tính cả ở bước 07, không chỉ 01–06.

Ghi lại trong báo cáo những chỗ đã phân tích sai, tôi đã yêu cầu sửa gì và số liệu nào chứng minh."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #19)</strong></summary>

Đã chốt và bổ sung đầy đủ **Mục 13 (Task 2)** vào [REPORT.md](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/REPORT.md):

- **Mục 13.1:** Bảng số liệu đã rà soát theo 3 nhóm endpoint (`Auth-heavy`, `Read-heavy`, `Transactional`) từ 4 file `.jtl` chính thức, tách riêng cửa sổ Ramp-up và Giữ tải của Stress, tách rõ 4 loại kết quả ở Bước `07` dựa trên `failureMessage` (giữ giả định nghiệp vụ `>= min_order_amount` cho ca bằng ngưỡng `300000`), và tính lỗi ngoài dự kiến cho cả `01–07`.
- **Mục 13.2:** Mục tiêu đề xuất cho `p95` và tỷ lệ lỗi kèm công thức và cửa sổ đo chính xác (ghi rõ pha Spike `60–120s` gồm `5s` tăng tải `20→300 VU` + `55s` giữ `300 VU`, và qua mạng thật cần đo lại thực nghiệm).
- **Mục 13.3:** Bảng đánh giá các đề xuất tối ưu với cột **Đánh giá** (*Khả thi* / *Chưa có căn cứ cho SUT hiện tại* / *Sửa chức năng*), **Căn cứ từ code**, **Lợi ích dự kiến**, **Điều cần kiểm chứng** (đã sửa nhận định về `WAL`/`busy_timeout` với kiến trúc 1 connection hiện tại, `02`/`05`, và connection pool).
- **Mục 13.4:** Bảng tổng hợp 5 nhóm nhận định/thiết kế sai ban đầu của AI, yêu cầu sửa của bạn và số liệu/code thực tế chứng minh.

[Bằng chứng đối chiếu: Artifact cập nhật: REPORT.md (Mục 13 — Task 2)]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Nội dung mục Task 2 đã khớp các ý chính em rà soát, nhưng nếu người đọc muốn tự kiểm tra lại con số p99 = 6 ms hay thông lượng từng bậc thì trong bài vẫn thiếu công thức tính tường minh, mốc timestamp gốc và các dòng log JTL cụ thể làm dẫn chứng.
- **5. Bản sinh viên sửa:** Sang lượt #20, em bổ sung công thức nearest-rank sorted[ceil(n*q)-1], cách chia thời lượng cửa sổ tính từ sample đầu tiên (1796057846763) và trích nguyên văn 3 dòng dữ liệu thực tế từ file stress_20261130_235723.jtl vào báo cáo.

---

### Artifact #20 — Verdict: `VALID`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #20
Tool: Google Antigravity (Gemini)
Thời gian: 17:22:43 01/12/2026
Prompt:
"Bổ sung cách tính nearest-rank và ghi rõ mốc thời gian lấy từ sample đầu tiên nên cửa sổ ramp/hold là xấp xỉ.

Thêm các dòng JTL thực tế minh họa phần review, có timestamp, label, elapsed, responseCode, success và failureMessage. Với p99 và throughput thì ghi cách tính tổng hợp để kiểm tra lại.

Giải thích ngắn lý do chọn các ngưỡng đề xuất, không coi chúng là SLA hay ngưỡng đã được kiểm chứng."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #20)</strong></summary>

Đã bổ sung vào [REPORT.md](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/REPORT.md):

- **Mục 13.1:** Công thức tính tổng hợp **nearest-rank percentile** (`sorted[Math.floor(n * q)]`, với `n = 290,810`, `q = 0.99` → chỉ số `287,901` cho `p99 = 6 ms`), công thức **throughput** (`Samples / Độ dài cửa sổ (s)`), và ghi rõ mốc $t = 0\text{s}$ lấy từ `timeStamp` của sample đầu tiên (`1796057846763`) nên ranh giới các cửa sổ ramp/hold mang tính **xấp xỉ**.
- **Mục 13.2:** Giải thích ngắn lý do chọn các ngưỡng đề xuất dựa trên mức đo thực tế (`2–5 ms`, `0%` lỗi ngoài dự kiến) và khẳng định rõ đây là **mục tiêu tham khảo ban đầu, không phải SLA hay ngưỡng đã được kiểm chứng**.
- **Mục 13.4:** Trích nguyên văn 3 dòng JTL thực tế từ [stress_20261130_235723.jtl](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/results/stress_20261130_235723.jtl) (đầy đủ `timeStamp`, `elapsed`, `label`, `responseCode`, `success`, `failureMessage`) cho sample đầu tiên, ca `valid_percent` và ca `min_amount_boundary`.

[Bằng chứng đối chiếu: Artifact hoàn chỉnh Task 2: REPORT.md (Mục 13.1, 13.2, 13.4)]

</details>

- **3. Verdict:** `VALID`
- **4. Lý do đối chiếu:** Sau khi thêm công thức tính, mốc thời gian bắt đầu và các dòng JTL gốc, toàn bộ số liệu ở mục 13 đã có thể kiểm chứng chéo trực tiếp từ file log thô mà không còn mâu thuẫn giữa bảng tổng hợp với phần nhận xét.
- **5. Bản sinh viên sửa:** Em chạy kiểm tra lại các con số của bài Stress trên file JTL một lần nữa thấy khớp hoàn toàn nên chốt nội dung này cho Mục 13 trong REPORT.md.

---

### Artifact #21 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #21
Tool: Google Antigravity (Gemini)
Thời gian: 17:30:10 01/12/2026
Prompt:
"Giờ đề xuất quy trình kiểm thử hiệu năng liên tục cho SUT. Khi có commit thì thay đổi nào cần chạy test, chạy bài nào, lấy baseline và so sánh p95 ra sao để phát hiện chậm đi?

Dựa trên các test hiện có, giải thích cách tránh báo động giả và xử lý các lỗi coupon đã biết. Kèm flowchart, chi phí chạy và hạn chế. Cho tôi xem đề xuất trước, chưa triển khai CI."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #21)</strong></summary>

Dưới đây là đề xuất quy trình **Kiểm thử Hiệu năng Liên tục (Continuous Performance Testing — Task 3)** thiết kế riêng cho `eshop-sut` và bộ test plan hiện có (chỉ trình bày đề xuất để bạn duyệt, chưa triển khai CI).

---

### 1. Sơ đồ quy trình (Flowchart)

```mermaid
flowchart TD
    A["Commit mới trên repo SUT"] --> B{"Thay đổi thuộc backend/ hoặc dependency?"}
    B -- "Không (docs, UI tĩnh, comment)" --> C["Bỏ qua Performance Test"]
    B -- "Có" --> D{"Chạm DB / Concurrency / Lịch Nightly?"}
    D -- "Không (commit thường)" --> E["Cấp phát Runner cố định -> Restart server.js + chạy seed.js (~39s)"]
    D -- "Có (hoặc Nightly)" --> F["Chạy đủ bộ: Load + Spike + Stress + Soak (~34 phút)"]
    E --> G["Chạy Load (6p) + Spike (3.5p) -> Xuất .jtl thô"]
    F --> G2["Xuất .jtl thô toàn bộ 4 bài"]
    G --> H["Script phân tích .jtl thô (cửa sổ Hold): nearest-rank p95 + lọc failureMessage"]
    G2 --> H
    H --> I{"Lỗi ngoài dự kiến > 0%?"}
    I -- "Có (5xx, timeout, SQLITE_BUSY, 01-06 fail)" --> J["FAIL Pipeline: Cảnh báo lỗi ổn định / tải"]
    I -- "Không (chỉ có 3 ca coupon Known Issue)" --> K{"p95 > p95_baseline*(1+25%) VÀ (p95 - p95_baseline) > 3ms?"}
    K -- "Có" --> L["Chạy xác nhận lại 1 lần để loại nhiễu"]
    L -- "Vẫn vượt" --> M["Gắn cờ p95 Regression + chặn merge"]
    L -- "Không vượt" --> N["PASS (nhiễu tạm thời)"]
    K -- "Không" --> O["PASS + Cập nhật Baseline nếu là nhánh main"]
```

---

### 2. Quy tắc chọn bài test theo loại Commit

| Loại thay đổi trong Commit | Bài test chạy | Lý do |
|---|---|---|
| Chỉ sửa `README.md`, báo cáo, CSS/UI thuần không đổi API | **Không chạy** | Không ảnh hưởng hiệu năng backend hay SQLite. |
| Sửa route, middleware, logic xử lý trong `backend/server.js` | **Load (`50 VU`, 6p) + Spike (`20→300→20 VU`, 3.5p)** *(hoặc bản Load rút gọn 2p cho PR nháp)* | Kiểm tra nhanh cả tải ổn định lẫn phản ứng khi tải tăng vọt (~10 phút cả seed). |
| Sửa `database.js` (schema, index, WAL), nâng cấp `express`/`sqlite3`, hoặc chạy **Nightly** | **Chạy thêm Stress (`100→1000 VU`, 7.5p) + Soak (`500 VU`, 15p giữ tải)** | Phát hiện suy giảm điểm gãy hoặc rò rỉ bộ nhớ dài hạn mà Load ngắn không thấy. |

---

### 3. Cách lấy Baseline & So sánh `p95` phát hiện chậm đi

1. **Cách lấy Baseline:**
   - Baseline được lấy từ **lần chạy đạt chuẩn gần nhất trên nhánh `main`** trên **cùng một máy/runner cố định**, sau khi restart `server.js` và chạy lại `scripts/seed.js` (đảm bảo DB luôn khởi đầu giống hệt nhau: `50` categories, `100` coupons, `2012` users, `11000` orders).
   - Tính `p95` bằng **nearest-rank trực tiếp trên `.jtl` thô** (không dùng số xấp xỉ của Dashboard) trên **cửa sổ giữ tải** (ví dụ `60–360s` của Load, `390–448.8s` của Stress), lưu theo cả mức tổng thể lẫn 3 nhóm endpoint (`Auth-heavy`, `Read-heavy`, `Transactional`).
2. **Quy tắc gắn cờ chậm đi (Regression):**
   - Dùng **ngưỡng kép** (phải thỏa mãn cả hai điều kiện mới gắn cờ):
     $$\text{p95}_{\text{mới}} > \text{p95}_{\text{baseline}} \times (1 + 25\%) \quad \text{VÀ} \quad (\text{p95}_{\text{mới}} - \text{p95}_{\text{baseline}}) > 3\text{ ms}$$
   - Ví dụ: với `p95_baseline = 2 ms`, `p95_mới` phải vượt quá **`5 ms`** mới bị coi là suy giảm hiệu năng đáng kể.

---

### 4. Tránh báo động giả (False Alarms) & Xử lý lỗi coupon đã biết

#### A. Cách tránh báo động giả
- **Chống nhiễu làm tròn ở độ trễ nhỏ:** Trên localhost, `p95` chỉ ở mức `2–3 ms`. Nếu chỉ dùng tỷ lệ `+20%`, việc nhảy từ `2 ms` lên `3 ms` (`+50%`) sẽ gây báo động giả liên tục. Ngưỡng kép có thêm `Δ_min > 3 ms` loại bỏ hoàn toàn nhiễu làm tròn `1–2 ms`.
- **Loại bỏ pha Ramp-up khi so sánh:** Dữ liệu Stress thực tế cho thấy gai `Max = 143 ms` xuất hiện ở pha ramp-up (`360–390s`), không phải pha giữ tải (`Max = 47 ms`). So sánh `p95` trên cửa sổ **Hold** giúp số liệu ổn định hơn.
- **Chạy xác nhận lại (Re-run on warn):** Nếu lần chạy đầu vượt ngưỡng nhẹ, tự động chạy lại 1 lần trên runner rảnh để loại nhiễu do tiến trình nền của OS/GC.

#### B. Xử lý 3 ca lỗi coupon đã biết ở Bước `07`
- Trong pipeline phân tích `.jtl`, tách thành **2 cổng độc lập**:
  1. **Cổng Hiệu năng & Ổn định tải:** Đọc cột `failureMessage`; loại trừ các ca khớp đúng chuỗi lỗi đã đăng ký (`Case [valid_percent]`, `Case [min_amount_boundary]`). Mọi lỗi còn lại (`5xx`, timeout, `SQLITE_BUSY`, `01–06` fail, hoặc lỗi khác ở `07`) đều tính là **lỗi ngoài dự kiến** và làm **FAIL** pipeline nếu `> 0%` (ở Load/Soak).
  2. **Cổng Chức năng (Known Issues):** Đếm riêng 3 ca bug coupon để theo dõi trạng thái bug (không làm hỏng kết quả đánh giá tải). Nếu một commit mới sửa đúng công thức `%` hoặc dấu `>=`, các ca đó chuyển sang `PASS` và pipeline nhắc cập nhật danh sách Known Issues.

---

### 5. Đánh đổi: Chi phí chạy & Hạn chế

- **Chi phí thời gian:**
  - Mỗi commit backend chạy `seed (~39s)` + `Load (6p)` + `Spike (3.5p)` tốn khoảng **10 phút**.
  - Bộ đầy đủ (thêm Stress + Soak) tốn khoảng **34 phút**, không khả thi nếu chạy trên từng commit nhỏ trong ngày (nên đẩy sang Nightly).
- **Chi phí hạ tầng:** Để số liệu `p95` mức vài mili-giây có ý nghĩa so sánh, **không dùng shared runner** có tài nguyên biến động ("noisy neighbor"), mà cần **self-hosted runner cố định** (chi phí duy trì máy riêng).
- **Hạn chế của mô hình:**
  1. `initDatabase()` xóa sạch DB mỗi khi `server.js` khởi động, nên mọi lần chạy CI đều phải chịu chi phí seed lại `~39s`.
  2. Chạy trên localhost của runner không đo được ảnh hưởng của **mạng thật** (băng thông, TLS, packet loss).
  3. Độ phân giải mili-giây nguyên (`1 ms`, `2 ms`) của JMeter khiến các suy giảm nhỏ dưới `1 ms` khó quan sát rõ cho tới khi tải hoặc kích thước dữ liệu đủ lớn.

Bạn xem đề xuất Task 3 này đã đầy đủ và hợp lý chưa? Nếu đồng ý, tôi sẽ bổ sung vào [REPORT.md](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/REPORT.md).

[Bằng chứng đối chiếu: Bản nháp đề xuất Continuous Performance Testing (Task 3)]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Bản đề xuất quy trình CI đầu tiên đặt lịch chạy Nightly nằm sau nhánh kiểm tra commit nên nếu trong ngày không có commit sửa backend thì Nightly cũng không chạy; ngoài ra chưa tính gần 40 giây restart và seed lại DB trước mỗi bài, lọc lỗi cũ quá lỏng dễ che khuất lỗi 5xx mới, và cho tự động ghi đè baseline sau mỗi lần pass dễ gây trượt ngưỡng dần theo thời gian.
- **5. Bản sinh viên sửa:** Ở lượt #22, em tách lịch Nightly thành nhánh kích hoạt độc lập, cộng thêm chu trình restart -> seed -> verify vào từng bài kể cả lần chạy xác nhận lại, giữ nguyên mẫu lỗi khi tính p95, đối chiếu lỗi đã biết theo đúng cặp mã HTTP + nội dung lỗi và khóa baseline riêng cho từng cấu hình.

---

### Artifact #22 — Verdict: `INCOMPLETE`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #22
Tool: Google Antigravity (Gemini)
Thời gian: 17:33:19 01/12/2026
Prompt:
"Nightly cần đường kích hoạt riêng, không phụ thuộc có commit đổi backend. Mỗi bài và lần chạy xác nhận đều phải restart, seed, verify, tính lại chi phí theo đó.

Known issue đừng lọc chỉ bằng tiền tố failureMessage, phải khớp đúng ca và dấu hiệu lỗi đã biết để không bỏ sót lỗi mới. Chỉ tách khi phân loại lỗi, không loại khỏi p95.

Baseline phải cùng cấu hình và thời lượng test; bản Load 2 phút cần baseline riêng. Nêu cách xử lý khi chưa có baseline và tránh tự cập nhật sau mọi lần pass gây trôi baseline.

Ngưỡng kép chỉ giúp giảm báo động do dao động nhỏ, không khẳng định loại bỏ hoàn toàn nhiễu.
Sửa cả flowchart cho khớp rồi bổ sung Task 3 vào REPORT.md."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #22)</strong></summary>

Đã sửa flowchart cho khớp toàn bộ và bổ sung **Mục 14 (Task 3 — Đề xuất Quy trình Kiểm thử Hiệu năng Liên tục)** vào [REPORT.md](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/REPORT.md):

- **Flowchart & Kích hoạt Nightly độc lập:** Tách nhánh **Lịch Nightly (Cron độc lập)** chạy bộ đầy đủ không phụ thuộc commit backend; mọi bài test và lần chạy xác nhận lại đều đi qua bước `Restart server.js → seed.js → verify (~39s/lần)`.
- **Xử lý Known Issue chặt chẽ:** Khớp đồng thời `label`, `responseCode` và dấu hiệu lỗi cụ thể của `valid_percent` (`got discount=-`) và `min_amount_boundary` (`Đơn hàng chưa đủ giá trị tối thiểu`); chỉ tách khi phân loại lỗi, **giữ nguyên trong tập tính `p95`**.
- **Quản lý Baseline & Ngưỡng kép:** Tách baseline theo đúng cấu hình và thời lượng (bản `Load 2p` có baseline riêng), nêu rõ cách xử lý khi chưa có baseline, **không tự động ghi đè baseline sau mỗi lần PASS** để tránh trôi baseline, và ghi nhận ngưỡng kép chỉ giúp **giảm báo động giả do dao động nhỏ** chứ không loại bỏ hoàn toàn nhiễu.
- **Chi phí chạy thực tế:** Tính đủ thời gian `Restart → seed → verify` trước mỗi bài (`~10.8 phút` cho bộ Commit `Load + Spike`, `~35.6 phút` cho bộ Đầy đủ Nightly, cộng thêm `~39s + thời lượng bài` nếu phải chạy xác nhận lại).

[Bằng chứng đối chiếu: Artifact cập nhật: REPORT.md (Mục 14 — Task 3)]

</details>

- **3. Verdict:** `INCOMPLETE`
- **4. Lý do đối chiếu:** Lưu đồ mới đã tách nhánh Nightly và quản lý baseline chặt chẽ hơn, nhưng ở nhánh chạy xác nhận lại (re-run) lại nhảy thẳng vào bước so sánh p95 mà quên kiểm tra xem lần chạy lại có phát sinh lỗi ngoài dự kiến hay không; đồng thời điều kiện lọc commit chưa tính tới thay đổi ở package.json, script seed, CSV hay chính file JMX.
- **5. Bản sinh viên sửa:** Sang lượt #23, em thêm nút kiểm tra lỗi ngoài dự kiến ngay sau bước chạy xác nhận lại trên lưu đồ, mở rộng danh sách đường dẫn kích hoạt pipeline sang cả dependency, test plan, script và dữ liệu CSV, đồng thời ghi rõ thời gian chạy là mức ước tính.

---

### Artifact #23 — Verdict: `VALID`

**1. Công cụ, Thời gian & Prompt nguyên văn:**
```text
Artifact #23
Tool: Google Antigravity (Gemini)
Thời gian: 17:52:55 01/12/2026
Prompt:
"Sửa flowchart phải kiểm tra lại lỗi ngoài dự kiến trước khi so p95, có lỗi thì fail dù p95 thấp.

Quy tắc bỏ qua commit phải xét cả dependency, cấu hình chạy, test plan và dữ liệu test, không chỉ đường dẫn backend.

Ghi thời gian pipeline là ước tính, chưa tính hết thời gian khởi động và tạo report. Các phần còn lại giữ nguyên."
```

<details>
<summary><strong>2. Output AI nguyên văn (Artifact #23)</strong></summary>

Đã cập nhật [REPORT.md](file:///D:/HCM%20Ú/Năm%204/Testing/HW05/REPORT.md) (giữ nguyên các phần còn lại):

1. **Flowchart (`Mục 14.1`):** Thêm bước kiểm tra `Lần chạy lại có lỗi ngoài dự kiến (> 0%)?` ngay sau bước chạy xác nhận lại (`Q`) và trước khi so `p95` (`R`) — nếu có lỗi thì dẫn thẳng về `FAIL Pipeline` (`J`) dù `p95` thấp.
2. **Quy tắc bỏ qua commit (`Mục 14.1` & `14.2`):** Cập nhật điều kiện bỏ qua chỉ áp dụng khi commit thuần sửa docs, báo cáo, UI tĩnh, comment; nếu chạm `backend/`, dependency, cấu hình chạy, test plan (`test-plans/*.jmx`), script seed hoặc dữ liệu test (`data/*.csv`) đều kích hoạt chạy test.
3. **Chi phí thời gian (`Mục 14.5`):** Ghi rõ các mốc thời gian pipeline là **ước tính**, chưa tính hết thời gian khởi động runner/JMeter JVM, khởi động `server.js` và xuất HTML report sau mỗi bài.

[Bằng chứng đối chiếu: Artifact hoàn chỉnh Task 3: REPORT.md (Mục 14.1, 14.2, 14.5)]

</details>

- **3. Verdict:** `VALID`
- **4. Lý do đối chiếu:** Lưu đồ và bảng quy tắc sau khi chỉnh đã kiểm tra chặt cổng lỗi ở cả hai lượt chạy, bao quát đủ các thay đổi ảnh hưởng tới kết quả đo tải và phân tích rõ sự đánh đổi giữa chi phí thời gian chạy máy với nguy cơ báo động nhầm.
- **5. Bản sinh viên sửa:** Em kiểm tra lại toàn bộ đường đi của lưu đồ Mermaid khớp với phần diễn giải bên dưới và đưa thiết kế này vào Mục 14 của REPORT.md.

---

## 3. Tổng kết Độ chính xác AI

| Chỉ số | Số lượng | Tỉ lệ |
|---|---:|---:|
| Tổng artifact AI sinh đã audit | 23 | 100% |
| VALID (đúng, dùng nguyên) | 6 | 26.09% |
| INVALID (sai; loại bỏ) | 0 | 0.00% |
| INCOMPLETE (chấp nhận sau khi sửa) | 17 | 73.91% |

## 4. Kết luận — Khi nào nên / không nên dùng AI?

Qua 23 lượt trao đổi trong bài này, em thấy AI giúp làm nhanh phần đọc mã nguồn SUT, viết khung script seed dữ liệu và dựng cấu trúc XML cho các file JMeter. Tuy vậy, AI hay sai ở các chi tiết kỹ thuật cụ thể hoặc kết luận hơi vội khi chưa đối chiếu dữ liệu gốc, ví dụ dùng biểu thức chuỗi trong thẻ boolProp của JMeter, nhầm cơ chế kiểm tra JWT khi xóa DB, lấy p99 = 4 ms trên bảng tóm tắt thay vì tính 6 ms từ JTL thô, hay gợi ý bật WAL theo lối mòn. Kinh nghiệm em rút ra là chỉ dùng AI để đẩy nhanh phần dựng khung, còn mọi giả định nghiệp vụ và số liệu báo cáo đều phải tự chạy thử và kiểm tra lại trên log thực tế.

## 5. Mandatory Disclosure

*Bộ script seed.js, các file dữ liệu CSV, bốn test plan JMeter, bộ skill tái sử dụng và bản nháp phân tích ban đầu trong bài tập này có sự hỗ trợ của Google Antigravity (Gemini). Trong suốt quá trình làm, em đã trực tiếp đọc đối chiếu mã nguồn SUT, sửa cơ chế gán cố định tài khoản cho từng VU, viết lại các điều kiện kiểm tra nghiệp vụ coupon, tính lại phân vị p99 từ file JTL gốc và chỉnh lại lưu đồ kiểm thử liên tục. Toàn bộ các lần chạy đo tải chính thức, theo dõi tài nguyên máy và quay video thuyết minh đều do em tự thực hiện trên máy cá nhân. Nhật ký chi tiết 23 lượt trao đổi nằm ở Mục 3 phía trên, và em cam đoan không sử dụng AI để tạo khống bất kỳ số liệu hay bằng chứng thực thi nào.*
