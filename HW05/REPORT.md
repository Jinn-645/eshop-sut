# HW05 — Báo cáo kiểm thử hiệu năng

**Sinh viên:** Lục Hoàng Tuấn

**MSSV:** 23120393

**Lớp/Khóa:** CQ2023/3

**Môn học:** Kiểm thử phần mềm

**Giảng viên hướng dẫn:** Lâm Quang Vũ

Bài thực hành sử dụng JMeter để kiểm thử cùng một luồng gồm 7 request trên hệ thống eShop. Các kịch bản Load, Stress, Spike và Soak được thực hiện trên máy cá nhân, với dữ liệu đầu vào từ CSV và backend Node.js sử dụng SQLite.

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

## 6. Quy trình chuẩn bị và khôi phục dữ liệu

Trước mỗi bài Load, Stress, Spike và Soak, backend được khởi động lại rồi chạy seed. Hàm `initDatabase()` xóa và tạo lại các bảng khi server khởi động, giúp các lần đo bắt đầu từ cùng bộ dữ liệu. Hai lệnh được thực hiện ở hai terminal riêng:

```powershell
node "D:\HCM Ú\Năm 4\Testing\HW05\eshop-sut\backend\server.js"
```

```powershell
node "D:\HCM Ú\Năm 4\Testing\HW05\scripts\seed.js"
```

Script kiểm tra số lượng ban đầu là 2 user, 3 category, 4 coupon và 0 order. Trường hợp dữ liệu không sạch hoặc seed bị gián đoạn, quy trình khôi phục là dừng backend, khởi động lại để reset DB rồi thực hiện lại seed. Các bài đo chính thức chỉ bắt đầu sau khi seed và verify thành công.

Cấu hình seed dùng concurrency bằng 5. Script có tham số `SEED_CONCURRENCY` để điều chỉnh mức song song; các kết quả trong báo cáo không được xem là bằng chứng đã thử mọi giá trị của tham số này.

---
## 7. Thiết kế 3 Kịch bản Performance (Load / Stress / Spike) & Lý do chọn thông số

### 7.1. Môi trường và cấu hình phần cứng

| Thành phần | Cấu hình |
|---|---|
| Máy tính | ASUS TUF Dash F15 |
| Hostname | `DESKTOP-QITE9UA` |
| Hệ điều hành | Windows 11 Home 64-bit |
| CPU | Intel Core i5-12450H, 12 bộ xử lý logic, khoảng 2.0 GHz theo dxdiag |
| RAM | 24 GB (24.576 MB theo dxdiag) |
| Ổ chứa SUT và SQLite | Ổ D:, SSD NVMe Intel SSDPEKNU512GZ, dung lượng vật lý 512 GB |
| Công cụ tạo tải | Apache JMeter 5.6.3 |
| Backend | Node.js và SQLite, chạy cùng máy với JMeter |

Ảnh cấu hình máy được lưu tại [hardware_dxdiag.png](screenshots/hardware_dxdiag.png). Thông tin ổ D: được đối chiếu ngày 01/12/2026 bằng `Get-PhysicalDisk` và `Get-Partition -DriveLetter D | Get-Disk`. Máy còn có SSD Micron 2300 1 TB, nhưng dữ liệu SUT của bài nằm trên ổ Intel.

JMeter và backend dùng chung tài nguyên máy. Vì vậy, kết quả phản ánh môi trường localhost này và không được dùng để suy ra trực tiếp khả năng phục vụ trên máy chủ hoặc mạng thực tế.

### 7.2. Bảng thông số 3 kịch bản (`test-plans/23120393_*.jmx`)

| Hạng mục | 1. Load (`23120393_Load_20261130.jmx`) | 2. Stress (`23120393_Stress_20261130.jmx`) | 3. Spike (`23120393_Spike_20261130.jmx`) |
|---|---|---|---|
| **Số VU & Hình dạng tải** | **50 VU** ổn định | **5 bậc tăng dần tới 1000 VU:** `100 → 250 → 500 → 750 → 1000 VU` | **3 pha (`20 → 300 → 20 VU`):** Baseline `20 VU` + Spike `+280 VU` → Recovery `20 VU` |
| **Timeline** | Ramp-up `60s` (`0–60s`) + Hold `300s` (`60–360s`). **Tổng: `360s` (6 phút)** | 5 Thread Group chạy chồng thời gian, khởi động lệch nhau: mỗi bậc ramp `30s` + hold `60s` (`0 / 90 / 180 / 270 / 360s`). **Tổng: `450s` (7.5 phút)** | TG1 `20 VU` (`0–210s`, ramp `10s`); TG2 `+280 VU` (`60–120s`, ramp `5s`). **Tổng: `210s` (3.5 phút)** |
| **Think-time (đặt cấp Thread Group, trước mỗi request `01–07`)** | `1000 – 2000 ms` (`UniformRandomTimer`) | `500 – 1000 ms` (`UniformRandomTimer`) | `300 – 500 ms` (`UniformRandomTimer`) |
| **Phân bổ User (tách biệt hoàn toàn)** | `load_0001` → `load_0050` (`offset=0`) | TG1 `1–100`, TG2 `101–250`, TG3 `251–500`, TG4 `501–750`, TG5 `751–1000` | TG1 `1–20` (`offset=0`), TG2 `21–300` (`offset=20`) |
| **Mục đích & Lý do chọn thông số** | Đo hiệu năng ổn định ở tải bình thường (~30–35 req/s) mà không làm nghẽn SQLite/CPU trên i5-12450H. | Ép RPS tăng theo từng bậc (500–1000ms think-time) để tìm **điểm bão hòa / điểm gãy** (`SQLITE_BUSY`, `5xx`, p95 vọt lên). | Đo sức chịu **sốc tải đột biến** (`20 → 300 VU` trong `5s`) và khả năng **hồi phục** ở pha `120–210s`. |
| **Điều kiện dừng sớm** | `ECONNREFUSED`, lỗi `5xx`/timeout > `5%` (30s), CPU/RAM > `90%`. | Lỗi hạ tầng (`5xx`, `SQLITE_BUSY`, timeout) > `15%` (30s), p95 > `5000ms` (30s), crash hoặc CPU `100%` kéo dài. | Crash (`ECONNREFUSED`), hoặc ở pha Recovery lỗi `5xx` > `20%` / latency không giảm sau `60s`. |
| **Report View riêng** | **Summary Report** | **Aggregate Report** | **Response Time Graph** |

---

## 8. Các lỗi & Hạn chế JMX đã phát hiện và sửa

1. **`CSVDataSet` đổi user theo mỗi vòng lặp:** Thay bằng `JSR223PreProcessor` đọc `../data/users.csv` 1 lần vào `props`, gán cố định 1 tài khoản cho mỗi VU theo `userOffset + ctx.getThreadNum()` và lưu cờ `user_initialized = true`; đồng thời reset `token` và `userId` trước mỗi `01 POST /api/login`.
2. **Rủi ro chia lấy dư `% lines.size()` làm trùng user khi thiếu CSV:** Đã bỏ modulo, truy xuất trực tiếp `lines[threadIdx]` và kiểm tra `if (threadIdx >= lines.size())` để ghi lỗi rõ ràng, dừng thread (`ctx.getThread().stop()`) và dừng test engine (`ctx.getEngine().askThreadsToStop()`).
3. **`ThreadGroup.scheduler` dùng `${__P(scheduler,true)}` trong `boolProp`:** JMeter đánh giá chuỗi này thành `false` khi parse XML. Đã sửa thành `<boolProp name="ThreadGroup.scheduler">true</boolProp>` tường minh, chốt `duration = 360s` cho Load, vẫn giữ khả năng smoke theo số vòng qua `-Jloops=1` hoặc `-Jloops=11`.
4. **Thiếu điều kiện bỏ qua khi login lỗi:** Bọc `02 → 07` trong `IfController` (`useExpression = true`) chỉ chạy khi `JMeterThread.last_sample_ok == "true"` và `token` / `userId` hợp lệ.
5. **Assertion `01–06` ban đầu chỉ kiểm tra HTTP 200:** Bổ sung kiểm tra nội dung JSON trả về cho từng bước (`"Login successful"` + `"token"` ở `01`, `${email}` ở `02`, `"Điện thoại"` ở `03`, `"SAVE10"` + `"FIX_001"` ở `04`, `"total_amount"` + `"status"` ở `05`, `"Profile updated"` ở `06`).
6. **Lỗi XML entity ở Spike JMX:** Sửa ký tự `&` chưa escape trong `testname` thành `&amp;` để XML hợp lệ.

---

### 8.1. Nhận xét về nguyên nhân các sai sót

Qua quá trình rà soát, em nhận thấy các lỗi chủ yếu xuất phát từ việc cấu hình được sinh theo mẫu nhưng chưa được kiểm tra đầy đủ trong ngữ cảnh của bài. Với CSV, việc có nhiều tài khoản hơn số VU đã bị hiểu nhầm là bảo đảm mỗi VU giữ một tài khoản cố định. Cách dùng modulo cũng giúp tránh lỗi chỉ số nhưng lại che mất trường hợp thiếu dữ liệu.

Ở phần scheduler và ký tự `&`, cấu hình nhìn hợp lý ở dạng văn bản nhưng chưa tuân thủ đúng kiểu dữ liệu và cú pháp XML của JMX. Việc chỉ kiểm tra HTTP 200 và thiếu điều kiện sau login cho thấy bản thiết kế ban đầu chưa xét đủ nội dung response và quan hệ phụ thuộc giữa các request. Em đã sửa những điểm này rồi chạy smoke để kiểm tra hành vi thực tế trước khi tăng tải. Đây là nhận xét từ quá trình đối chiếu, không phải kết luận về cơ chế bên trong của mô hình AI.

## 9. Kết quả Smoke Test từ JTL thực tế (`results/`)

| File `.jtl` | Kịch bản | Tổng Sample | Pass | Fail | Min / Avg / Max (ms) | Ghi nhận chi tiết từ log JTL |
|---|---|---:|---:|---:|---|---|
| `smoke_1x1_20261130_004126.jtl` | Load (`1 VU × 1 vòng`) | `7` | `7` | `0` | `1 / 5.7 / 26` | Toàn bộ `01 → 07` Pass với `FIX_001` (`400000`). |
| `smoke_1x11_20261130_004441.jtl` | Load (`1 VU × 11 vòng`) | `77` | `74` | `3` | `1 / 2.4 / 29` | `01 → 06` Pass 100%. `07` Fail đúng **3 ca bug SUT**: `SAVE10 400k` (`-3600000`/`4000000`), `PCT_001 500k` (`-4500000`/`5000000`), và `SAVE10 300k` biên ngưỡng (`HTTP 400` thay vì `200`). |
| `smoke_stress_20261130_205344.jtl` | Stress (5 Thread Group × `1 VU`) | `40` | `34` | `6` | `1 / 8.0 / 51` | Có `5` ca `01 POST /api/login` trả `401` (vòng/lần chạy khi DB chưa seed) và `IfController` **đã bỏ qua đúng `02 → 07`** (không sinh thêm sample thừa); `35` sample của vòng hợp lệ có `34` Pass và `1` Fail đúng bug `SAVE10` ở Step 5. |
| `smoke_spike_20261130_205344.jtl` | Spike (2 Thread Group × `1 VU`) | `16` | `14` | `2` | `1 / 8.7 / 35` | `2` ca `01` trả `401` được `IfController` bỏ qua `02 → 07` đúng thiết kế; `14` sample của 2 Thread Group hợp lệ Pass 100%. |


---

## 10. Kết quả chạy thực tế: Load, Stress, Spike & Soak

Số liệu được tổng hợp từ các lần chạy nêu trong bảng. Percentile tính trực tiếp từ JTL theo phương pháp nearest-rank được dùng khi đối chiếu kết quả; số hiển thị trên HTML dashboard được phân biệt theo nguồn.

### 10.1. Bảng tổng hợp 4 kịch bản

| Kịch bản | File JTL thực tế | Thời gian chạy thực tế | Tổng Samples | Throughput (req/s) | Avg / p95 / p99 / Max (ms) | Tổng Fail | Lỗi coupon đã biết (`07`) | Lỗi ngoài dự kiến / Hạ tầng |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| **Load** (`50 VU`) | `load_20261201_152516.jtl` | `357.8s` | `10,992` | `30.7` | `1.19 / 2 / 3 / 31` | `423` (`3.85%`) | `423` (`3.85%`) | **`0` (`0.00%`)** |
| **Stress** (`100→1000 VU`) | `stress_20261130_235723.jtl` | `448.8s` | `290,810` | `648.0` | `1.51 / 3 / 6 / 143` | `11,216` (`3.86%`) | `11,216` (`3.86%`) | **`0` (`0.00%`)** |
| **Spike** (`20→300→20 VU`) | `spike_20261201_145435.jtl` | `208.6s` | `50,236` | `240.8` | `1.05 / 2 / 3 / 29` | `1,921` (`3.82%`) | `1,921` (`3.82%`) | **`0` (`0.00%`)** |
| **Soak** (`500 VU`, 15m giữ tải) | `soak_20261201_154330.jtl` | `958.7s` | `618,595` | `645.2` | `1.09 / 2 / 3 / 190` | `24,043` (`3.89%`) | `24,043` (`3.89%`) | **`0` (`0.00%`)** |

### 10.2. Diễn biến chi tiết từng pha của Spike (`spike_20261201_145435.jtl`)
- **Baseline (`0–60s`):** `2,915` samples, `48.6 req/s`, `Avg = 1.21 ms`, `p95 = 2 ms`, `Max = 29 ms`, `0` lỗi hạ tầng.
- **Spike (`60–120s`, đỉnh `300 VU`):** `42,918` samples, `715.3 req/s`, `Avg = 1.05 ms`, `p95 = 2 ms`, `Max = 13 ms`, `0` lỗi hạ tầng.
- **Recovery (`120–208.6s`, hạ về `20 VU`):** `4,403` samples, `49.7 req/s`, `Avg = 0.93 ms`, `p95 = 2 ms`, `Max = 4 ms`, `0` lỗi hạ tầng. Hệ thống hồi phục ngay lập tức về mức nền.

### 10.3. Diễn biến theo thời gian của Soak (`soak_20261201_154330.jtl` & `soak_20261201_154330.log`)

| Khoảng thời gian | VU thực tế | Samples | Throughput (req/s) | Avg (ms) | p95 (ms) | p99 (ms) | Max (ms) | Lỗi coupon đã biết | Lỗi ngoài dự kiến |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Ramp-up (`0–60s`)** | `13 → 500` | `20,753` | `345.9` | `1.22` | `3` | `5` | `28` | `751` | **`0`** |
| **Giữ tải 1 (`60–240s`)** | `500` | `119,769` | `665.4` | `0.95` | `2` | `3` | `14` | `4,668` | **`0`** |
| **Giữ tải 2 (`240–420s`)** | `500` | `119,808` | `665.6` | `0.95` | `2` | `3` | `12` | `4,664` | **`0`** |
| **Giữ tải 3 (`420–600s`)** | `500` | `119,713` | `665.1` | `0.99` | `2` | `3` | `56` | `4,668` | **`0`** |
| **Giữ tải 4 (`600–780s`)** | `500` | `119,740` | `665.2` | `1.08` | `2` | `3` | `18` | `4,665` | **`0`** |
| **Giữ tải 5 (`780–958.7s`)** | `500 → 1` | `118,812` | `664.8` | `1.43` | `3` | `4` | `190` | `4,627` | **`0`** |

- **Kiểm tra log (`soak_20261201_154330.log`):** Không ghi nhận `ERROR` hay `WARN` runtime; quá trình sinh HTML report tại `reports/soak_20261201_154330` hoàn tất bình thường.
- **Tài nguyên quan sát tại snapshot `screenshots/soak_resources.png` (phút ~`10:26`):** `node.exe` (PID `24428`) tiêu thụ `2%` CPU (`4%` CPU utility) và `195,056 K` (~`190.5 MB`) Working set memory.
- **Đối chiếu với Stress & Nhận xét mức tải duy trì được:**
  - Ở `500 VU` trong bài Soak (`~665 req/s` trong suốt 15 phút giữ tải, gần với cửa sổ giữ 500 VU của Stress `~664.3 req/s`; mức `~613.4 req/s` của cả Step 3 bao gồm thời gian tăng tải), throughput dao động trong khoảng hẹp (`664.8–665.6 req/s`) và `0` lỗi hạ tầng.
  - Ở giai đoạn cuối (`780–958.7s`), `Avg` nhích từ `0.95 ms` lên `1.43 ms`, `p95` từ `2 ms` lên `3 ms`, và xuất hiện `Max = 190 ms` (tương đồng với hiện tượng đuôi latency bắt đầu tăng ở Step 5 `1000 VU` của Stress `Max = 143 ms`), nhưng chưa gây lỗi hay suy giảm throughput.
  - **Kết luận về ngưỡng:** Trong cả Stress (`1000 VU`) và Soak (`500 VU` trong ~16 phút), hệ thống **chưa chạm ngưỡng lỗi/bão hòa (`0%` lỗi hạ tầng)**. Do đó **không kết luận `500 VU` hay `1000 VU` là ngưỡng tối đa** của hệ thống — chỉ xác nhận được rằng hệ thống đã duy trì ổn định mức **`500 VU` (~`665 req/s`) trong 15 phút** và hoàn thành bậc Stress cuối gồm **30 giây tăng từ `750` lên `1000 VU`, sau đó khoảng 60 giây giữ `1000 VU`** (khoảng `1,325.5 req/s` trong cửa sổ giữ tải; `1,274 req/s` là trung bình của cả bậc cuối, gồm tăng tải) với `0` lỗi hạ tầng.

---

## 11. Video Demo

- **Load:** https://youtu.be/gQTHsrr4Ok8
- **Stress:** https://youtu.be/pi9bmDgimvs
- **Spike:** https://youtu.be/_pEEk3_jmkg

---

## 12. Bằng chứng kiểm thử, lỗi ghi nhận và giới hạn kết quả

### 12.1. Bằng chứng theo lần chạy

Bộ số liệu chính trong mục 10 và 13 sử dụng Load `20261201_152516`, Stress `20261130_235723`, Spike `20261201_145435` và Soak `20261201_154330`. Mỗi lần chạy có JTL, log và thư mục HTML report tương ứng trong `results/` và `reports/`.

Ba loại báo cáo được sử dụng lần lượt là Summary Report cho Load, Aggregate Report cho Stress và Response Time Graph cho Spike. Ảnh được lưu trong `screenshots/`, cùng các ảnh `load_resources.png`, `stress_resources.png`, `spike_resources.png` và `soak_resources.png` ghi nhận tài nguyên khi chạy.

Riêng ảnh [load_summary.png](screenshots/load_summary.png) và bằng chứng trong hai comment GitHub sử dụng lần Load trước đó, `load_20261130_233712.jtl`, gồm **11.010 sample và 423 lỗi assertion**. Bảng kết quả chính sử dụng lần Load `load_20261201_152516.jtl`, gồm **10.992 sample và 423 lỗi assertion**. Hai lần chạy được lưu riêng, không gộp số liệu.

### 12.2. Các lỗi đã ghi nhận trên GitHub

| Issue | Hiện tượng | Bằng chứng HW05 |
|---|---|---|
| [#40 — Sai công thức giảm phần trăm](https://github.com/tthphat/eshop-sut/issues/40#issuecomment-7307031247) | SAVE10 với tổng 400.000 trả giảm -3.600.000 và thành tiền 4.000.000; PCT_001 gặp cùng lỗi công thức | 282 lỗi assertion trong lần Load `20261130_233712`, kèm ảnh Summary Report và trích JTL |
| [#41 — Từ chối đơn bằng ngưỡng tối thiểu](https://github.com/tthphat/eshop-sut/issues/41#issuecomment-7307069001) | SAVE10 với tổng 300.000 trả HTTP 400; expected theo quy tắc áp dụng từ ngưỡng là HTTP 200 | 141 lỗi assertion trong cùng lần Load, kèm ảnh Summary Report và trích JTL |

Bằng chứng HW05 được bổ sung dưới dạng comment vào hai issue đã tồn tại. Đây là hai lỗi chức năng được phát hiện khi chạy performance test. Tổng tỷ lệ assertion fail không được xem là tỷ lệ lỗi do quá tải. Với ca bằng ngưỡng, báo cáo giữ giả định nghiệp vụ đã nêu ở mục 4.1.

### 12.3. Giới hạn đo đạc

Bài Soak xác nhận hệ thống duy trì khoảng **665 req/s ở 500 VU trong 15 phút giữ tải**, không ghi nhận lỗi ngoài dự kiến. Các phép đo hiện tại chưa xác định được mức tải tối đa của phần cứng.

Ảnh tài nguyên Soak tại khoảng phút 10:26 ghi nhận working set của backend khoảng **190,5 MB**. Đây là giá trị tại một thời điểm, không phải đỉnh bộ nhớ của toàn bài. Do không có chuỗi đo RAM liên tục, kết quả chưa đủ để kết luận về memory ceiling hoặc hiện tượng rò rỉ bộ nhớ.

Trong các lần chạy chính thức, không ghi nhận lỗi lockout. Quy trình khởi động lại backend và seed lại trước mỗi bài đưa dữ liệu, gồm trạng thái khóa tài khoản, về trạng thái ban đầu. Các lỗi HTTP 401 trong smoke được trình bày riêng ở mục 9 và không gộp vào số liệu chạy tải chính thức.

