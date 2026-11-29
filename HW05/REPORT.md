# HW05 — Báo cáo Thiết kế Dữ liệu Test & Kết quả Seed (Flow 01 → 07)

## 1. Phạm vi Flow & Phân nhóm Endpoint

Flow kiểm thử gồm 7 bước theo thứ tự:

| Bước | Endpoint | Nhóm | Correlation / Phụ thuộc |
|---|---|---|---|
| `01` | `POST /api/login` | Auth-heavy | Nhận `email`, `password` từ `users.csv`; trích `$.token` và `$.user.id` |
| `02` | `GET /api/users/me` | Auth-heavy | Phụ thuộc `01` (`Authorization: Bearer ${token}`) |
| `03` | `GET /api/categories` | Read-heavy | Độc lập (không cần token) |
| `04` | `GET /api/coupons` | Read-heavy | Phụ thuộc `01` (`authenticateToken` được gắn tại `server.js:356`) |
| `05` | `GET /api/orders/my-orders` | Read-heavy | Phụ thuộc `01` (lấy `req.user.id` từ JWT) |
| `06` | `PUT /api/users/me` | Transactional | Phụ thuộc `01`; gửi đủ `name`, `shipping_address`, `phone` từ `users.csv` |
| `07` | `POST /api/apply-coupon` | Transactional | Không cần token; nhận `code`, `total_amount` từ `coupons.csv` và `user_id` từ `01` (`$.user.id`) |

---

## 2. Thiết kế Dữ liệu Seed (`scripts/seed.js`)

### 2.1. Quy mô dữ liệu (tính cả dữ liệu mặc định của `database.js`)

| Đối tượng | Mặc định (`initDatabase`) | Tạo thêm qua API | Tổng sau seed | Ghi chú |
|---|---|---|---|---|
| **Categories** | `3` | `47` | **`50`** | `Category 04` → `Category 50` |
| **Coupons** | `4` | `96` | **`100`** | `SAVE10`, `BIGBUY`, `VIP100`, `EXPIRED` + `66 FIX_*` + `15 PCT_*` + `10 EXHAUST_*` + `5 EXP_*` |
| **Users (chạy tải)** | `1` (`test@eshop.com`) | `2000` | **`2001`** (+`1` admin) | `load_0001@eshop.com` → `load_2000@eshop.com`, tách biệt khỏi user lockout |
| **Users (lockout)** | `0` | `10` | **`10`** | `lock_001@eshop.com` → `lock_010@eshop.com`, tách riêng sang `lockout_users.csv` |
| **Orders** | `0` | `5–6 / user` | **`11,000`** | User lẻ `5` đơn, user chẵn `6` đơn |
| **Coupon usage** | `0` | `1 / load user` | **`2,000` request OK** | Gọi `POST /api/coupon-usage` cho mã `EXHAUST_01` (`max_uses_per_user = 1`) trên cả `2000` user tải |

### 2.2. Thứ tự tạo dữ liệu qua API & Cơ chế an toàn

1. **Đăng nhập Admin (`POST /api/login`)** lấy `adminToken`.
2. **Kiểm tra DB sạch trước khi seed** trên cả 4 tài nguyên (`users === 2`, `categories === 3`, `coupons === 4`, `orders === 0`). Nếu sai bất kỳ con số nào (kể cả do seed dở ở bước category/coupon), script dừng ngay để tránh tạo trùng.
3. **Tạo 47 Categories (`POST /api/categories`)** và **96 Coupons (`POST /api/admin/coupons`)** bằng `adminToken`.
4. **Đăng ký 2000 load users + 10 lockout users (`POST /api/register`)**.
5. **Đăng nhập từng load user (`POST /api/login`)** để lấy `userToken` riêng, sau đó tạo **5–6 orders (`POST /api/checkout`)** và **1 lượt dùng `EXHAUST_01` (`POST /api/coupon-usage`)** (vì cả 2 endpoint này đều lấy `req.user.id` từ JWT).
6. **Không retry `POST`:** Chỉ `GET` mới retry tối đa 3 lần; toàn bộ `POST` chỉ chạy 1 lần (`maxAttempts = 1`) để tránh tình huống server đã `INSERT` vào SQLite nhưng client retry gây bản ghi trùng.

---

## 3. Cấu trúc CSV & Căn cứ thông số Coupon

### 3.1. Các file CSV đã xuất (`data/`)
- `data/users.csv` (**2001 dòng** = 1 header + 2000 user tải): `email,password,name,shipping_address,phone`
- `data/lockout_users.csv` (**11 dòng** = 1 header + 10 user lockout): `email,correct_password,wrong_password,name`
- `data/coupons.csv` (**12 dòng** = 1 header + 11 ca kiểm thử): `code,total_amount,expected_status,expected_discount,expected_final,expected_error_contains,case_type`

### 3.2. Chi tiết 11 ca kiểm thử trong `data/coupons.csv`

| `code` | `total_amount` | `expected_status` | `expected_discount` | `expected_final` | `expected_error_contains` | `case_type` |
|---|---:|---:|---:|---:|---|---|
| `FIX_001` | `400000` | `200` | `50000` | `350000` | *(trống)* | `valid_fixed` |
| `FIX_002` | `400000` | `200` | `50000` | `350000` | *(trống)* | `valid_fixed` |
| `FIX_003` | `400000` | `200` | `50000` | `350000` | *(trống)* | `valid_fixed` |
| `BIGBUY` | `600000` | `200` | `50000` | `550000` | *(trống)* | `valid_fixed` |
| `SAVE10` | `400000` | `200` | `40000` | `360000` | *(trống)* | `valid_percent` |
| `PCT_001` | `500000` | `200` | `50000` | `450000` | *(trống)* | `valid_percent` |
| `SAVE10` | `300000` | `200` | `30000` | `270000` | *(trống)* | `min_amount_boundary` |
| `EXHAUST_01` | `400000` | `400` | *(trống)* | *(trống)* | `đã đạt giới hạn` | `exhausted` |
| `EXPIRED` | `400000` | `400` | *(trống)* | *(trống)* | `hết hạn` | `expired` |
| `EXP_001` | `400000` | `400` | *(trống)* | *(trống)* | `hết hạn` | `expired` |
| `FIX_001` | `150000` | `400` | *(trống)* | *(trống)* | `giá trị tối thiểu` | `below_min_amount` |

---

## 4. Giả định nghiệp vụ & Các lỗi SUT dự kiến Assertion sẽ phát hiện

### 4.1. Giả định nghiệp vụ cho ca bằng ngưỡng (`min_amount_boundary`)
- SUT không có tài liệu đặc tả chi tiết cho toán tử so sánh mức tối thiểu (`>` hay `>=`).
- Báo cáo áp dụng **giả định nghiệp vụ phổ biến**: thông báo *"Đơn hàng chưa đủ giá trị tối thiểu `min_order_amount`"* có nghĩa là đơn hàng **từ `min_order_amount` trở lên (`total_amount >= min_order_amount`)** thì hợp lệ.
- Do đó, ca `SAVE10` (`min_order_amount = 300000`, `10%`) với `total_amount = 300000` được đặt kỳ vọng đúng là `HTTP 200`, `discount_amount = 30000`, `final_amount = 270000`.

### 4.2. Các lỗi SUT dự kiến bị bắt khi giữ Assertion theo nghiệp vụ đúng
1. **Lỗi tính giảm giá theo phần trăm (`server.js:400, 420`):**
   - Code SUT: `discount_amount = Math.floor(total_amount * (1 - coupon.discount_value))` (ví dụ `SAVE10` với `400000` ra `discount_amount = -3,600,000` và `final_amount = 4,000,000`).
   - Assertion trên `SAVE10` (`400000`) và `PCT_001` (`500000`) sẽ **FAIL** theo đúng chủ trương phát hiện bug (không sửa expected theo code sai).
2. **Lỗi điều kiện biên mức tối thiểu (`server.js:379`):**
   - Code SUT dùng `if (total_amount > coupon.min_order_amount)` (thiếu dấu `=`), nên ở mức bằng ngưỡng `SAVE10` (`300000`) SUT trả `HTTP 400` thay vì `HTTP 200`. Assertion trên ca `min_amount_boundary` sẽ **FAIL** và ghi nhận lỗi biên này.

---

## 5. Kết quả Verify thực tế từ `scripts/seed.js`

Chạy kiểm chứng thực tế trên `http://localhost:3000` (concurrency = `5`, exit code `0`):

- **Thời gian chạy:** `39.1s`
- **Categories (đếm qua `GET /api/categories`):** `50`
- **Coupons (đếm qua `GET /api/coupons`):** `100`
- **Users (đếm qua `GET /api/admin/users`):** `2012` (`2` mặc định + `2000` load + `10` lockout)
- **Orders (đếm qua `GET /api/admin/orders`):** `11000`
- **Coupon usage:** **`2000` request `POST /api/coupon-usage` trả về `HTTP 200` thành công**.
  - **Giới hạn xác minh:** SUT không cung cấp API `GET` để đọc bảng `coupon_usage`, nên con số `2000` là tổng số request `POST /api/coupon-usage` thành công chứ **không phải đếm trực tiếp trong SQLite (`SELECT COUNT(*)`)**.
  - Kiểm tra chéo qua `POST /api/apply-coupon` với mã `EXHAUST_01` chỉ thực hiện trên **3 user mẫu** (`load_0001`, `load_1001`, `load_2000`); cả 3 đều trả `HTTP 400` kèm thông báo chứa `"đã đạt giới hạn"`.
- **Kiểm tra đơn hàng mẫu (`GET /api/orders/my-orders`) & mã hợp lệ (`FIX_001`):** Đạt đúng số đơn (`5` hoặc `6`) và `FIX_001` (`400000`) trả `discount_amount = 50000`, `final_amount = 350000`.

---

## 6. Hướng dẫn chạy & Xử lý khi chạy lại

1. **Chạy trước mỗi phiên test (Load / Stress / Spike / Soak):**
   - Terminal 1: `node "D:\HCM Ú\Năm 4\Testing\HW05\eshop-sut\backend\server.js"` *(mỗi lần khởi động, `initDatabase()` tự động xóa và tạo lại DB mặc định)*.
   - Terminal 2: `node "D:\HCM Ú\Năm 4\Testing\HW05\scripts\seed.js"`.
2. **Nếu gặp lỗi `Database is not clean` hoặc seed bị gián đoạn giữa chừng:**
   - Dừng `server.js` (`Ctrl+C`), khởi động lại `node server.js` để reset sạch DB về `2/3/4/0`, rồi chạy lại `node scripts/seed.js`.
3. **Nếu gặp `SQLITE_BUSY` trên máy tải cao:**
   - Chạy với concurrency thấp hơn: `$env:SEED_CONCURRENCY=2; node "D:\HCM Ú\Năm 4\Testing\HW05\scripts\seed.js"`.
