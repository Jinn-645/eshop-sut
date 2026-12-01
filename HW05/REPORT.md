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

---
## 13. Task 2 — Phân tích dữ liệu chính thức, Mục tiêu đề xuất & Kiểm chứng AI (Human Review)

### 13.1. Phân tích số liệu đã rà soát theo nhóm Endpoint & Tách lỗi (4 file JTL chính thức)

Dữ liệu lấy trực tiếp từ 4 file `.jtl` chính thức (`load_20261201_152516.jtl`, `stress_20261130_235723.jtl`, `spike_20261201_145435.jtl`, `soak_20261201_154330.jtl`), không gộp các lần smoke hay lần chạy lại.

#### A. So sánh theo 3 nhóm Endpoint (`Auth-heavy`: `01–02`, `Read-heavy`: `03–05`, `Transactional`: `06–07`)

| Nhóm Endpoint | Bài chạy | Samples | Throughput (`req/s`) | Avg (`ms`) | p95 (`ms`) | p99 (`ms`) | Max (`ms`) | Fail (`%`) |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| **Auth-heavy** (`01`, `02`) | Load (`357.8s`) | `3,169` | `8.86` | `1.12` | `2` | `3` | `31` | `0` (`0.00%`) |
| | Spike (`208.6s`) | `14,573` | `69.87` | `0.99` | `2` | `3` | `29` | `0` (`0.00%`) |
| | Soak (`958.7s`) | `177,099` | `184.73` | `1.03` | `2` | `3` | `159` | `0` (`0.00%`) |
| | Stress (`448.8s`) | `83,811` | `186.75` | `1.46` | `3` | `6` | `116` | `0` (`0.00%`) |
| **Read-heavy** (`03`, `04`, `05`) | Load | `4,716` | `13.18` | `1.22` | `2` | `3` | `18` | `0` (`0.00%`) |
| | Spike | `21,532` | `103.23` | `1.08` | `2` | `3` | `13` | `0` (`0.00%`) |
| | Soak | `265,112` | `276.53` | `1.14` | `2` | `3` | `149` | `0` (`0.00%`) |
| | Stress | `124,629` | `277.70` | `1.51` | `3` | `6` | `100` | `0` (`0.00%`) |
| **Transactional** (`06`, `07`) | Load | `3,107` | `8.68` | `1.20` | `2` | `5` | `7` | `423` (`13.61%`) |
| | Spike | `14,131` | `67.75` | `1.05` | `2` | `4` | `12` | `1,921` (`13.59%`) |
| | Soak | `176,384` | `183.98` | `1.07` | `2` | `4` | `190` | `24,043` (`13.63%`) |
| | Stress | `82,370` | `183.54` | `1.57` | `4` | `7` | `143` | `11,216` (`13.62%`) |

- **Phương pháp tính tổng hợp để kiểm tra lại:**
  - **Percentile (nearest-rank):** Sắp xếp toàn bộ giá trị `elapsed` (ms) của tập mẫu tăng dần (mảng 0-based độ dài $n$), lấy phần tử tại chỉ số `Math.ceil(n * q) - 1` (với Stress: $n = 290,810$, $q = 0.99 \Rightarrow$ chỉ số `287,901` cho **`p99 = 6 ms`**).
  - **Throughput (`req/s`):** Tính bằng `Số sample trong cửa sổ / Độ dài cửa sổ (s)`, trong đó `Độ dài toàn bài = (max(timeStamp + elapsed) - min(timeStamp)) / 1000`, tính từ lúc bắt đầu sample đầu tiên đến lúc hoàn tất sample cuối cùng. Với cửa sổ con, chọn sample theo thời điểm bắt đầu trong khoảng `[a, b)` và chia cho độ dài cửa sổ thực tế; cửa sổ cuối được giới hạn bởi thời điểm kết thúc bài. Throughput theo nhóm endpoint dùng cùng thời lượng toàn bài để có thể so sánh giữa các nhóm.
  - **Lưu ý mốc thời gian Stress (`stress_20261130_235723.jtl`):** Mốc $t = 0\text{s}$ được lấy từ `timeStamp` của sample đầu tiên (`1796057846763`), không phải thời điểm JMeter khởi tạo engine, nên ranh giới các cửa sổ ramp/hold dưới đây mang tính **xấp xỉ**:
  - Step 1 (`100 VU`): Ramp `0–30s` (`71.9 req/s`, `p95=4ms`, `p99=6ms`) | Hold `30–90s` (`132.8 req/s`, `p95=2ms`, `p99=2ms`)
  - Step 2 (`250 VU`): Ramp `90–120s` (`240.5 req/s`, `p95=2ms`, `p99=5ms`) | Hold `120–180s` (`333.1 req/s`, `p95=2ms`, `p99=3ms`)
  - Step 3 (`500 VU`): Ramp `180–210s` (`511.8 req/s`, `p95=2ms`, `p99=5ms`) | Hold `210–270s` (`664.3 req/s`, `p95=3ms`, `p99=4ms`)
  - Step 4 (`750 VU`): Ramp `270–300s` (`840.9 req/s`, `p95=3ms`, `p99=5ms`) | Hold `300–360s` (`998.8 req/s`, `p95=3ms`, `p99=5ms`)
  - Step 5 (`1000 VU`): Ramp `360–390s` (`1,172.9 req/s`, `p95=5ms`, `p99=13ms`, `Max=143ms`) | Hold `390–448.8s` (`1,325.5 req/s`, `p95=4ms`, `p99=8ms`, `Max=47ms`)
- **Phân tách lỗi dựa trên `failureMessage` tại `07 POST /api/apply-coupon`:**
  - **Pass `200` hợp lệ:** Load `564`, Spike `2,563`, Stress `14,951`, Soak `32,055`.
  - **Pass `400` mong đợi (negative cases):** Load `561`, Spike `2,564`, Stress `14,954`, Soak `32,057` (`success = true`).
  - **Fail do bug coupon đã biết:** Load `423`, Spike `1,921`, Stress `11,216` (`7,477` ca `Case [valid_percent]` và `3,739` ca `Case [min_amount_boundary]` theo giả định nghiệp vụ `>= min_order_amount`), Soak `24,043`.
  - **Lỗi ngoài dự kiến (tính trên cả `01–06` và `07`):** **`0` (`0.00%`)** ở cả 4 bài.

---

### 13.2. Mục tiêu đề xuất cho `p95` và Tỷ lệ lỗi (môi trường localhost hiện tại)

*(Đây là **mục tiêu đề xuất**, chưa phải SLA chính thức. Nếu chạy qua mạng thật, cần **đo lại thực nghiệm** trên môi trường đó chứ không chỉ cộng RTT).*

- **Cửa sổ đo:** Toàn bài với **Load** (`357.8s`) và **Soak** (`958.7s`); theo từng cửa sổ giữ tải (xấp xỉ `60s/bậc`, riêng cửa sổ cuối `390–448.8s` dài khoảng `58.8s` theo mốc sample đầu tiên) với **Stress**; và theo từng pha với **Spike** (`0–60s` Baseline, `60–120s` gồm `5s` tăng tải `20→300 VU` + `55s` giữ `300 VU`, `120–208.6s` Recovery).
- **Cách tính tỷ lệ lỗi:** `(Số sample lỗi thuộc nhóm đang xét / Tổng số sample trong cửa sổ đo) × 100%`.

| Chỉ số | Load (`50 VU`) & Soak (`500 VU`) | Stress (`100–1000 VU`) & Spike (`20→300→20 VU`) |
|---|---|---|
| **Mục tiêu `p95`** | Cảnh báo `> 10 ms` / Vượt ngưỡng `> 20 ms` | Cảnh báo `> 25 ms` / Vượt ngưỡng `> 50 ms` |
| **Tỷ lệ lỗi ngoài dự kiến** *(tính trên cả `01–07`, không tính 3 ca bug coupon đã biết)* | **`0%`** | **`< 1%`** |
| **Lỗi coupon đã biết (`07`)** | Theo dõi tách riêng (`~3.85%` toàn bài) | Theo dõi tách riêng (`~3.85%` toàn bài) |

- **Lý do chọn các ngưỡng đề xuất:** Thực tế đo trên localhost cho thấy Load/Soak đạt `p95 = 2–3 ms`, Stress/Spike đạt `p95 = 2–5 ms` và `0%` lỗi ngoài dự kiến. Các mốc `10/20 ms` (tải ổn định) và `25/50 ms` (tải đỉnh/sốc) cùng `< 1%` lỗi được chọn làm **mức mục tiêu tham khảo ban đầu** (chừa khoảng đệm gấp vài lần mức đo thực tế để phát hiện bất thường rõ rệt), **không phải SLA chính thức và chưa phải ngưỡng đã được kiểm chứng** qua mạng thật hay tải cao hơn.

---

### 13.3. Đánh giá các đề xuất tối ưu đối chiếu với code SUT (chưa sửa code)

| Đề xuất | Đánh giá | Căn cứ từ code | Lợi ích dự kiến | Điều cần kiểm chứng |
|---|---|---|---|---|
| **1. Thêm Index** (`users(email)`, `orders(user_id)`, `coupon_usage(coupon_id, user_id)`) | **Khả thi** | `database.js:29-81` mới có `PRIMARY KEY(id)` và `UNIQUE(coupons.code)`; chưa có index cho cột lọc ở `01`, `05`, `07`. | Giảm quét toàn bảng khi dữ liệu lớn dần. | Đo lại `p95`/`p99` của `01`, `05`, `07` khi DB lớn hơn (`> 11k` orders). |
| **2. Bật `PRAGMA journal_mode = WAL` & `busy_timeout`** | **Chưa có căn cứ cho SUT hiện tại** | `database.js:5-11` mở **1 connection `sqlite3.Database`** duy nhất với mode mặc định. | Với 1 connection hiện tại chưa có căn cứ khẳng định WAL giúp đọc/ghi đồng thời tốt hơn; `busy_timeout` chỉ cho phép chờ khóa, có thể làm tăng latency. | Benchmark thực nghiệm so sánh với kịch bản ghi nặng hơn; hiện tại ghi nhận `0` lỗi `SQLITE_BUSY`. |
| **3. Bỏ `SELECT *` ở `01`, `02` và giới hạn dữ liệu ở `04`, `05`** | **Khả thi** | `01`/`02` (`server.js:35, 113`) trả 1 user nhưng lộ `password`, `reset_token`; `04` (`L357`) đọc toàn bộ bảng `coupons`; `05` (`L313`) đọc đơn của `req.user.id` (`WHERE user_id = ?`). | Giảm JSON thừa, tăng bảo mật ở `01`/`02`; tránh payload phình to ở `04` (hoặc `05` nếu 1 user có rất nhiều đơn). | Kiểm tra tương thích với `frontend-web` trước khi bỏ field hoặc thêm phân trang. |
| **4. Áp dụng Connection Pool** | **Chưa có căn cứ cho SUT hiện tại** | `database.js:5` chỉ dùng **1 instance `sqlite3.Database`** trong 1 tiến trình Node.js. | SUT hiện không có pool để điều chỉnh; chưa có bằng chứng việc thêm nhiều connection cải thiện hiệu năng. Điều này không có nghĩa SQLite không thể dùng nhiều connection hoặc pool. | Nếu muốn thử nghiệm nhiều connection đọc cho SQLite, cần benchmark riêng để đo thực tế. |
| **5. Cache in-memory / Redis cho `03 GET /api/categories`** | **Chưa có căn cứ cho SUT hiện tại** | `03` (`server.js:243-247`) đọc 50 dòng, thực tế `Avg = 0.80–1.24 ms`. | Giảm truy vấn SQLite cho danh mục. | Chi phí đồng bộ cache khi CRUD categories (`L249-278`) trong khi `03` không phải điểm nghẽn. |
| **6. Sửa bug `07 POST /api/apply-coupon`** (`>=` và công thức `%`) | **Sửa chức năng** | `server.js:379, 400, 420`. | Sửa đúng kết quả tính giảm giá và điều kiện biên (không phải tối ưu hiệu năng). | Chạy lại bộ test `coupons.csv` sau khi sửa để xác nhận 11/11 ca pass. |

---

### 13.4. Bằng chứng Human Review — Các nhận định sai của AI đã được phát hiện & sửa

| # | Nhận định / Thiết kế sai ban đầu của AI | Yêu cầu sửa từ người kiểm tra (Student) | Số liệu / Code thực tế chứng minh |
|---|---|---|---|
| **1** | Đọc `pct3ResTime = 4 ms` từ `statistics.json` làm `p99` toàn bài Stress. | Yêu cầu kiểm tra trực tiếp `.jtl` thô và nêu rõ cách tính percentile. | Tính nearest-rank trên `290,810` mẫu trong `stress_20261130_235723.jtl` cho **`p99 = 6 ms`** (chênh với `4.0 ms` của `statistics.json`). |
| **2** | Gọi `1,274.0 req/s` (`360–448.8s`) là "throughput đỉnh" hoặc mức giữ `1000 VU`. | Yêu cầu tách riêng cửa sổ tăng tải và giữ tải theo mốc thời gian. | Đoạn `360–390s` (ramp `750→1000 VU`) đạt `1,172.9 req/s` (`Max=143ms`); đoạn giữ `1000 VU` (`390–448.8s`) đạt **`1,325.5 req/s`** (`Max=47ms`). |
| **3** | Ghi nhận sai hệ quả của bug `SAVE10` (`400000`) là `final_amount` âm; và xếp biên `SAVE10 300000` vào nhóm dưới ngưỡng (`400`). | Yêu cầu đối chiếu lại công thức và giữ giả định nghiệp vụ `>= min_order_amount`. | `server.js:400, 420` tính `discount = -3,600,000`, `final_amount = 4,000,000` (tăng 10 lần). Ca `SAVE10 300000` đặt expected `200 / 30000 / 270000` và bắt được `3,739` lỗi biên ở Stress. |
| **4** | Cho rằng server restart xóa DB làm JWT cũ trả `401` hàng loạt; và kết luận lỗi coupon chỉ dựa vào tỷ lệ lỗi không đổi. | Yêu cầu kiểm tra lại `authenticateToken` và dùng `failureMessage` từ `.jtl`. | `authenticateToken` (`server.js:100-110`) stateless với `SECRET_KEY` hardcode nên không trả `401` cho JWT cũ. Trong JTL, `11,216` lỗi Stress đều có `failureMessage` là `valid_percent` (`7,477`) và `min_amount_boundary` (`3,739`). |
| **5** | Cho rằng `WAL` chắc chắn giúp đọc/ghi đồng thời tốt hơn, `SQLite` không thể dùng pool, và `02`/`05` cần phân trang toàn bảng. | Yêu cầu đối chiếu đúng kiến trúc 1 connection, phân biệt lỗi ngoài dự kiến cho cả `07`, và không khẳng định khi chưa đo. | `database.js:5` mở 1 connection; `server.js:113` (`db.get` 1 user) và `L313` (`WHERE user_id = ?`). |

#### Dòng JTL thực tế trích nguyên văn từ `results/stress_20261130_235723.jtl` (minh họa kiểm chứng)
- **Sample đầu tiên (mốc $t = 0\text{s}$):**
  ```csv
  1796057846763,29,01 POST /api/login,200,OK,"Step 1 (+100 VU -> 100 total, users 1-100) 1-4",text,true,,645,261,6,6,http://localhost:3000/api/login,28,0,21
  ```
- **Lỗi `valid_percent` (`responseCode=200`, `success=false`):**
  ```csv
  1796057851820,2,07 POST /api/apply-coupon,200,OK,"Step 1 (+100 VU -> 100 total, users 1-100) 1-5",text,false,"Case [valid_percent] expected discount=40000, final=360000 but got discount=-3600000, final=4000000",396,265,22,22,http://localhost:3000/api/apply-coupon,2,0,0
  ```
- **Lỗi `min_amount_boundary` (`responseCode=400`, `success=false`):**
  ```csv
  1796057852305,1,07 POST /api/apply-coupon,400,Bad Request,"Step 1 (+100 VU -> 100 total, users 1-100) 1-7",text,false,"Case [min_amount_boundary] expected HTTP 200 but got 400 | body: {""error"":""Đơn hàng chưa đủ giá trị tối thiểu 300,000 ₫ để áp dụng mã này""}",374,265,24,24,http://localhost:3000/api/apply-coupon,1,0,0
  ```


---

## 14. Kết luận và đề xuất kiểm thử hiệu năng liên tục (Task 3)

Qua các bài chạy, hệ thống đáp ứng được mức tải đã thử nghiệm trên localhost, trong khi hai lỗi coupon vẫn xuất hiện và được tách khỏi lỗi ngoài dự kiến. Từ bộ test này, em đề xuất quy trình kiểm thử hiệu năng liên tục để phát hiện thay đổi sau các commit của SUT. Phần này trình bày thiết kế quy trình; chưa triển khai pipeline CI thực tế.

### 14.1. Sơ đồ quy trình (Flowchart)

```mermaid
flowchart TD
    A["Commit mới trên repo SUT"] --> B{"Chạm backend/, dependency, cấu hình, test plan hoặc data test?"}
    B -- "Không (chỉ docs, báo cáo, UI tĩnh, comment)" --> C["Bỏ qua Performance Test"]
    B -- "Có" --> D{"Chạm database.js / dependency lớn?"}
    D -- "Không" --> E["Chọn bộ Commit: Load + Spike"]
    D -- "Có" --> F["Chọn bộ Đầy đủ: Load + Spike + Stress + Soak"]
    N["Lịch Nightly (Cron độc lập)"] --> F
    E --> G["Trước mỗi bài: Restart server.js -> seed.js -> verify (~39s/lần)"]
    F --> G
    G --> H["Chạy JMeter xuất .jtl thô -> Tính nearest-rank p95 (giữ đủ mẫu 01-07) & phân loại lỗi"]
    H --> I{"Có lỗi ngoài dự kiến (> 0%) không khớp 2 dấu hiệu Known Issue?"}
    I -- "Có (5xx, timeout, SQLITE_BUSY, 01-06 fail, lỗi 07 mới)" --> J["FAIL Pipeline: Lỗi ổn định / chức năng mới"]
    I -- "Không" --> K{"Đã có Baseline cùng cấu hình & thời lượng?"}
    K -- "Chưa có" --> L["Lưu kết quả làm Baseline khởi tạo (chờ duyệt) -> PASS nếu cổng lỗi đạt"]
    K -- "Đã có" --> M{"p95 > p95_baseline*(1+25%) VÀ (p95 - p95_baseline) > 3ms?"}
    M -- "Không" --> P["PASS (không tự ghi đè Baseline để tránh trôi baseline)"]
    M -- "Có" --> Q["Chạy xác nhận lại 1 lần (Restart -> seed -> verify -> test lại)"]
    Q --> I2{"Lần chạy lại có lỗi ngoài dự kiến (> 0%)?"}
    I2 -- "Có" --> J
    I2 -- "Không" --> R{"Vẫn vượt ngưỡng kép?"}
    R -- "Có" --> S["Gắn cờ p95 Regression + chặn merge"]
    R -- "Không" --> P
```

---

### 14.2. Quy tắc chọn bài test theo nguồn kích hoạt

| Nguồn kích hoạt | Bài test chạy | Lý do |
|---|---|---|
| **Commit chỉ sửa docs, báo cáo, UI tĩnh, comment** *(không chạm `backend/`, dependency, cấu hình chạy, test plan hay dữ liệu test)* | **Bỏ qua** | Không ảnh hưởng API, SQLite hay kịch bản đo tải. |
| **Commit sửa `backend/server.js`, cấu hình chạy, `test-plans/*.jmx`, `scripts/`, hoặc `data/*.csv`** | **Load (`50 VU`, 6p) + Spike (`20→300→20 VU`, 3.5p)** *(nếu dùng bản Load rút gọn 2p cho PR nháp thì phải dùng baseline riêng cho bản 2p)* | Kiểm tra nhanh cả tải ổn định, sốc tải và tính đúng đắn của test plan / dữ liệu test. |
| **Commit sửa `database.js` / dependency lớn** | **Bộ đầy đủ: Load + Spike + Stress + Soak** | Phát hiện thay đổi điểm gãy hoặc rò rỉ bộ nhớ dài hạn. |
| **Lịch Nightly (Cron độc lập)** | **Bộ đầy đủ: Load + Spike + Stress + Soak** | Chạy định kỳ bất kể có commit backend mới hay không để theo dõi độ ổn định dài hạn. |

---

### 14.3. Quản lý Baseline & Phát hiện `p95` Regression

1. **Nguyên tắc Baseline đồng nhất:**
   - Mỗi cấu hình và thời lượng test có **một baseline riêng** (ví dụ `Load 360s` tách biệt hoàn toàn với `Load 120s`), chạy trên **cùng runner cố định** và sau bước **Restart `server.js` → `seed.js` → verify**.
2. **Xử lý khi chưa có Baseline:**
   - Ở lần chạy đầu tiên hoặc khi thêm kịch bản mới chưa có baseline, pipeline **không chấm FAIL theo regression**; chỉ kiểm tra cổng lỗi ngoài dự kiến (`0%`) và lưu kết quả làm baseline khởi tạo (cần người kiểm tra duyệt trước khi khóa).
3. **Tránh trôi Baseline (Baseline Drift):**
   - **Không tự động cập nhật baseline sau mỗi lần PASS** trên nhánh `main` (vì nếu mỗi commit chậm đi một chút dưới ngưỡng `+25%` mà vẫn ghi đè baseline, độ trễ sẽ trôi tăng dần theo thời gian mà không bị phát hiện). Chỉ cập nhật baseline có kiểm soát theo chu kỳ hoặc khi có commit tối ưu/thay đổi được phê duyệt.
4. **Quy tắc gắn cờ Regression (Ngưỡng kép):**
   - Gắn cờ khi thỏa mãn đồng thời trên cửa sổ giữ tải (Hold):
     $$\text{p95}_{\text{mới}} > \text{p95}_{\text{baseline}} \times (1 + 25\%) \quad \text{VÀ} \quad (\text{p95}_{\text{mới}} - \text{p95}_{\text{baseline}}) > 3\text{ ms}$$
   - Ngưỡng kép chỉ giúp **giảm báo động giả do dao động nhỏ** (`1–2 ms` và làm tròn số nguyên ở mức độ trễ thấp trên localhost), **không loại bỏ hoàn toàn nhiễu** (do đó vẫn cần bước chạy xác nhận lại 1 lần khi vượt ngưỡng).

---

### 14.4. Xử lý 2 lỗi coupon đã biết tại Bước `07`

- **Chỉ tách khi phân loại lỗi, KHÔNG loại khỏi tập tính `p95`:** Toàn bộ các sample của Bước `07` (kể cả ca fail) vẫn được giữ nguyên khi tính `p95` để phản ánh đúng thời gian phản hồi thực tế của endpoint.
- **Khớp chặt theo ca và dấu hiệu lỗi cụ thể** (không lọc lỏng bằng mỗi tiền tố `failureMessage` để tránh bỏ sót lỗi `5xx` hoặc lỗi mới ở `07`):
  1. `valid_percent`: `label == "07 POST /api/apply-coupon"`, `responseCode == 200`, `failureMessage` chứa `Case [valid_percent]` và dấu hiệu `got discount=-` (sai công thức `%`).
  2. `min_amount_boundary`: `label == "07 POST /api/apply-coupon"`, `responseCode == 400`, `failureMessage` chứa `Case [min_amount_boundary]` và `"Đơn hàng chưa đủ giá trị tối thiểu"`.
- Mọi lỗi không khớp 2 dấu hiệu trên (kể cả lỗi mới ở `07` hay bất kỳ lỗi nào ở `01–06`) đều tính là **lỗi ngoài dự kiến** và làm **FAIL** pipeline.

---

### 14.5. Đánh đổi: Chi phí chạy & Hạn chế

- **Chi phí thời gian (ước tính, tính `Restart → seed → verify ~39s` trước mỗi bài; chưa tính hết thời gian khởi động runner/JVM, khởi động `server.js` và sinh HTML report sau mỗi bài):**
  - **Bộ Commit (`Load 6p + Spike 3.5p`):** `2 × 39s` (`~1.3p` seed/verify) + `9.5p` chạy tải ≈ **`10.8 phút`** *(nếu dùng Load 2p cho PR nháp: `~6.8 phút`)*. Nếu phải chạy xác nhận lại 1 lần cho bài bị nghi regression: cộng thêm `~39s + thời lượng bài đó` (`~6.7 phút` với Load 6p).
  - **Bộ Đầy đủ / Nightly (`Load 6p + Spike 3.5p + Stress 7.5p + Soak 16p`):** `4 × 39s` (`~2.6p` seed/verify) + `33p` chạy tải ≈ **`35.6 phút`**.
- **Chi phí hạ tầng:** Cần **self-hosted runner cố định** (tài nguyên cô lập) để số liệu `p95` mức vài mili-giây có giá trị so sánh, thay vì dùng shared runner có nhiễu phần cứng ("noisy neighbor").
- **Hạn chế:**
  1. `initDatabase()` xóa sạch DB mỗi lần `server.js` khởi động, buộc phải lặp lại chu trình `Restart → seed → verify` trước mỗi bài và mỗi lần chạy xác nhận.
  2. Đo trên localhost của runner không phản ánh được băng thông, TLS hay RTT của mạng thật.
  3. Độ phân giải mili-giây nguyên của JMeter khiến biến động dưới `1 ms` khó quan sát rõ cho tới khi tải hoặc kích thước dữ liệu tăng lớn hơn.

---

## 15. Phê bình việc sử dụng AI (AI Critique)

Trong bài kiểm thử hiệu năng này, những điểm sai và thiếu rõ nhất của AI tập trung ở khâu sinh cấu hình JMeter và đọc số liệu thống kê. Khi tạo test plan ban đầu, AI đặt biểu thức chuỗi vào thẻ boolProp của scheduler khiến JMeter hiểu thành false, dùng CSVDataSet mặc định làm tài khoản bị đổi sau mỗi vòng lặp rồi dùng phép chia lấy dư che mất lỗi thiếu dữ liệu, và đặt kỳ vọng ca biên SAVE10 300.000đ theo dấu lớn hơn đang viết sai trong code. Sang bước phân tích kết quả, AI lấy thẳng pct3ResTime = 4 ms từ bảng tóm tắt dashboard làm p99 toàn bài Stress thay vì tính ra 6 ms từ 290.810 dòng JTL thô, gộp cả 30 giây tăng tải vào thông lượng giữ 1.000 VU, đồng thời khuyên bật SQLite WAL theo lối mòn dù ứng dụng chỉ mở một kết nối và không hề gặp lỗi SQLITE_BUSY. AI không tự nhận ra các vấn đề này vì mô hình sinh câu trả lời dựa trên mẫu cấu hình quen thuộc ở dạng văn bản tĩnh, không tự kiểm tra hành vi thực thi của JMeter và ưu tiên đọc file tóm tắt có sẵn thay vì đối chiếu lại log gốc hay mã nguồn. Nguyên tắc em rút ra là chỉ dùng AI để dựng khung nhanh, còn mọi giả định nghiệp vụ, kịch bản chạy tải và con số đưa vào báo cáo đều phải tự kiểm chứng bằng smoke test, mã nguồn và dữ liệu JTL thực tế.

*Số từ theo khoảng trắng: 265 từ.*
