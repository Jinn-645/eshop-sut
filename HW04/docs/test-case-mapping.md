# Ánh xạ Test Case HW02 → HW04 (Web UI Automation)

> **Nguyên tắc thiết kế & kế thừa từ HW02:**
> - Ghi rõ nguồn gốc từng ca kiểm thử: **Tái sử dụng UI**, **Chuyển thể API → Web UI**, hoặc **Bổ sung từ đặc tả SRS**.
> - Giữ nguyên nguyên tắc từ HW02: **không tự ý biến các ca `Needs Clarification` (chưa có oracle trong SRS) thành ca Pass/Fail cứng**; mọi expected result trong `HW04/data/*.json` đều bám sát đặc tả nghiệp vụ gốc (`README.md` — SRS v2.0).
> - Toàn bộ dữ liệu đầu vào, tiền điều kiện và kết quả kỳ vọng được tách riêng 100% vào `HW04/data/*.json`.

---

## 1. Thống kê Tổng hợp Bộ Dữ liệu Kiểm thử HW04

| Feature | File dữ liệu JSON | File Test Script | Positive | Negative | Boundary / Edge | Tổng số TC |
| --- | --- | --- | :---: | :---: | :---: | :---: |
| **FR-04** — Quản lý hồ sơ cá nhân (Web User) | `data/fr04-profile.json` | `tests/fr04-profile.spec.ts` | 3 | 7 | 5 | **15** |
| **FR-09** — Mã giảm giá Checkout (Web User) | `data/fr09-coupon.json` | `tests/fr09-coupon.spec.ts` | 3 | 5 | 5 | **13** |
| **FR-15** — Quản lý sản phẩm CRUD (Web Admin) | `data/fr15-products.json` | `tests/fr15-products.spec.ts` | 5 | 4 | 5 | **14** |
| **Tổng cộng** | **3 files JSON** | **3 files `.spec.ts`** | **11** | **16** | **15** | **42** |

---

## 2. Bảng Ánh xạ Chi tiết HW02 → HW04

### 2.1. Pool A — FR-04: Quản lý hồ sơ cá nhân (`Web User` — `http://localhost:5173/profile`)

| ID HW04 | ID HW02 / Yêu cầu gốc | Phân loại | Nguồn chuyển đổi | Dữ liệu / Fixture chính | Expected Result (theo SRS FR-04) | File Test & Data |
| --- | --- | :---: | --- | --- | --- | --- |
| `HW04-FR04-TC01` | `P04-TC-01` | `positive` | Tái sử dụng UI | `name="Test User"`, `phone="0912345667"` (10 số, bắt đầu `0`), `address="12 Duong So 1"` | Lưu thành công (`200 OK`), hiện alert thành công; reload giữ đúng dữ liệu, `email` & `role` không đổi *(Phát hiện bug regex UI `^[1-9][0-9]{8,9}$` chặn số `0` đầu)* | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC02` | `P04-TC-02` | `edge` | Tái sử dụng UI | `phone="01234567890"` (biên trên hợp lệ 11 chữ số bắt đầu bằng `0`) | Lưu thành công (`200 OK`), reload vẫn hiển thị `01234567890` *(Phát hiện bug regex UI từ chối 11 số & số `0` đầu)* | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC03` | `P04-TC-10` / SRS FR-04 (R-02, R-09) | `positive` | Chuyển thể API → UI | `name="Nguyễn Văn An"`, `phone="0909123456"`, `address="456 Lê Lợi, Phường Bến Thành, Quận 1, TP.HCM"` | Cập nhật đồng thời cả 3 trường tiếng Việt có dấu và lưu bền vững sau reload | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC04` | `P04-TC-09` | `positive` | Tái sử dụng UI | Tài khoản `test@eshop.com` mở `/profile` | Ô Email hiển thị `test@eshop.com`, ở trạng thái `disabled` (không chỉnh sửa được qua UI) | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC05` | `P04-TC-12` / SRS FR-04 (R-01) | `negative` | Chuyển thể API → UI | Context trình duyệt sạch (chưa đăng nhập, không có token) mở `/profile` | Chặn hiển thị form hồ sơ, hiển thị thông báo `"Vui lòng đăng nhập"` | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC06` | `P04-TC-03` | `negative` | Tái sử dụng UI | `phone="01234567"` (8 chữ số) | Từ chối trên UI, không gọi `PUT /api/users/me`, DB giữ nguyên baseline | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC07` | `P04-TC-04` | `edge` | Tái sử dụng UI | `phone="012345678"` (biên dưới không hợp lệ `min - 1` = 9 chữ số) | Từ chối trên UI, báo lỗi SĐT, DB giữ nguyên baseline | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC08` | `P04-TC-05` | `edge` | Tái sử dụng UI | `phone="012345678901"` (biên trên không hợp lệ `max + 1` = 12 chữ số) | Từ chối trên UI, báo lỗi SĐT, DB giữ nguyên baseline | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC09` | `P04-TC-06` | `negative` | Tái sử dụng UI | `phone="0123456789012"` (13 chữ số) | Từ chối trên UI, báo lỗi SĐT, DB giữ nguyên baseline | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC10` | `P04-TC-07` & `P04-TC-11` | `negative` | Tái sử dụng UI + kiểm tra DB | `phone="1912345667"` (10 chữ số nhưng sai tiền tố `!= 0`) | Phải từ chối, không được báo `"Cập nhật thành công!"` hay lưu DB *(Phát hiện bug kép: cả UI & API đều chấp nhận lưu `1912345667`)* | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC11` | SRS FR-04 (R-03, R-04) | `edge` | Bổ sung từ SRS | `phone="912345678"` (9 chữ số + bắt đầu bằng `9`) | Phải từ chối do thiếu độ dài (< 10) và sai tiền tố (`!= 0`) *(Phát hiện bug UI regex `^[1-9][0-9]{8,9}$` cho lọt chuỗi 9 số bắt đầu bằng `1–9`)* | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC12` | `P04-TC-08` | `negative` | Tái sử dụng UI | `phone="091234566a"` (10 ký tự có chứa chữ cái) | Từ chối trên UI, không gọi API lưu, DB giữ nguyên baseline | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC13` | SRS FR-04 (R-05) | `negative` | Bổ sung từ SRS | `phone="191234567!"` (10 ký tự chứa ký tự đặc biệt `!`) | Từ chối chuỗi chứa ký tự không phải chữ số, DB giữ nguyên baseline | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC14` | `P04-TC-16` / SRS FR-04 (R-02) | `edge` | Bổ sung sau Human Review (UI HTML5 Required) | `name=""` (bỏ trống Họ Tên), `phone="0912345667"` | Trình duyệt chặn submit qua HTML5 `required` (`validity.valueMissing = true`, `validationMessage` khác rỗng), không gọi `PUT`, DB giữ nguyên baseline | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |
| `HW04-FR04-TC15` | `P04-TC-17` / SRS FR-04 (R-02) | `negative` | Bổ sung sau Human Review (Whitespace Name) | `name="   "` (chỉ chứa khoảng trắng), `phone="1912345678"` | Không được phép lưu Họ Tên rỗng chỉ gồm khoảng trắng vào hồ sơ *(Phát hiện bug thiếu `.trim()` ở cả UI `Profile.jsx` và Backend `PUT /api/users/me`)* | `tests/fr04-profile.spec.ts` / `data/fr04-profile.json` |

---

### 2.2. Pool B — FR-09: Mã giảm giá Giỏ hàng / Thanh toán (`Web User` — `http://localhost:5173/checkout`)

| ID HW04 | ID HW02 / Yêu cầu gốc | Phân loại | Nguồn chuyển đổi | Dữ liệu / Fixture chính | Expected Result (theo SRS FR-09) | File Test & Data |
| --- | --- | :---: | --- | --- | --- | --- |
| `HW04-FR09-TC01` | `P09-TC-01` | `positive` | Chuyển thể API → UI E2E | `code="BIGBUY"`, giỏ hàng `600,000 ₫`, `uses=0`, hoàn tất Checkout | Giảm `50,000 ₫`, Tổng thanh toán `550,000 ₫`; đặt hàng thành công, lưu `order.total_amount = 550000` và `uses = 1` | `tests/fr09-coupon.spec.ts` / `data/fr09-coupon.json` |
| `HW04-FR09-TC02` | `P09-TC-02` | `positive` | Chuyển thể API → UI | `code="SAVE10"` (10%), giỏ hàng tròn `500,000 ₫`, `uses=0` | Giảm `50,000 ₫`, Thành tiền `450,000 ₫` *(Phát hiện bug công thức `total * (1 - discount_value)` trả `-4,500,000 ₫` / `5,000,000 ₫`)* | `tests/fr09-coupon.spec.ts` / `data/fr09-coupon.json` |
| `HW04-FR09-TC03` | `P09-TC-03` | `positive` | Chuyển thể API → UI E2E | `code="VIP100"`, giỏ hàng `400,000 ₫`, `uses=0`, hoàn tất Checkout | Giảm `100,000 ₫`, Tổng thanh toán `300,000 ₫`; lưu đơn `300,000 ₫` và `uses = 1` | `tests/fr09-coupon.spec.ts` / `data/fr09-coupon.json` |
| `HW04-FR09-TC04` | `P09-TC-20` | `edge` | Chuyển thể API → UI E2E | `code="VIP100"`, giỏ hàng `400,000 ₫`, biên hợp lệ `uses = L - 1 = 1` (`max=2`) | Vẫn cho áp dụng thành công (`1 < 2`), giảm `100,000 ₫`, Tổng thanh toán `300,000 ₫`, sau đặt hàng `uses = 2` | `tests/fr09-coupon.spec.ts` / `data/fr09-coupon.json` |
| `HW04-FR09-TC05` | SRS FR-09 (C3 `>=`) / đối chiếu điểm ON `P09-TC-11` | `edge` | Bổ sung từ SRS (điểm ON không phụ thuộc `δ=1`) | `code="BIGBUY"`, giỏ hàng đúng bằng ngưỡng `500,000 ₫` (`min_order_amount = 500,000`), `uses=0` | Theo SRS (`total >= min_order_amount`), áp dụng thành công: giảm `50,000 ₫`, còn `450,000 ₫` *(Phát hiện bug toán tử `>` thay vì `>=` trong `server.js`)* | `tests/fr09-coupon.spec.ts` / `data/fr09-coupon.json` |
| `HW04-FR09-TC06` | SRS FR-09 (C3 `>=`) / đối chiếu điểm ON `P09-TC-15` | `edge` | Bổ sung từ SRS (điểm ON không phụ thuộc `δ=1`) | `code="VIP100"`, giỏ hàng đúng bằng ngưỡng `300,000 ₫` (`min_order_amount = 300,000`), `uses=0` | Theo SRS (`total >= min_order_amount`), áp dụng thành công: giảm `100,000 ₫`, còn `200,000 ₫` *(Phát hiện bug toán tử `>` thay vì `>=`)* | `tests/fr09-coupon.spec.ts` / `data/fr09-coupon.json` |
| `HW04-FR09-TC07` | `P09-TC-04` | `negative` | Chuyển thể API → UI | `code="NO_SUCH_P09"` (không có trong DB), giỏ hàng `600,000 ₫` | Báo lỗi mã không tồn tại (`404`), Tổng thanh toán giữ nguyên `600,000 ₫` | `tests/fr09-coupon.spec.ts` / `data/fr09-coupon.json` |
| `HW04-FR09-TC08` | `P09-TC-05` | `negative` | Chuyển thể API → UI | Fixture `code="INACTIVE09"` (`is_active = 0`), giỏ hàng `600,000 ₫` | Từ chối mã bị vô hiệu hóa (`404`), Tổng thanh toán giữ nguyên `600,000 ₫` | `tests/fr09-coupon.spec.ts` / `data/fr09-coupon.json` |
| `HW04-FR09-TC09` | `P09-TC-06` | `negative` | Chuyển thể API → UI | Mã seed `code="EXPIRED"` (`expired_at = 2020-01-01`), giỏ hàng `600,000 ₫` | Báo lỗi mã đã hết hạn (`400`), Tổng thanh toán giữ nguyên `600,000 ₫` | `tests/fr09-coupon.spec.ts` / `data/fr09-coupon.json` |
| `HW04-FR09-TC10` | SRS FR-09 (C3 / `P09-EP-07`) | `negative` | Bổ sung từ SRS | `code="BIGBUY"`, giỏ hàng `400,000 ₫` (`< 500,000 ₫`, số tròn không phụ thuộc `δ=1`) | Báo lỗi đơn hàng chưa đủ giá trị tối thiểu (`400`), Tổng thanh toán giữ nguyên `400,000 ₫` | `tests/fr09-coupon.spec.ts` / `data/fr09-coupon.json` |
| `HW04-FR09-TC11` | `P09-TC-18` | `edge` | Chuyển thể API → UI | `code="BIGBUY"`, biên chạm trần `uses = L = 1` (`max=1`), giỏ hàng `600,000 ₫` | Báo lỗi đã đạt giới hạn sử dụng (`400`), Tổng thanh toán giữ nguyên `600,000 ₫` | `tests/fr09-coupon.spec.ts` / `data/fr09-coupon.json` |
| `HW04-FR09-TC12` | `P09-TC-21` | `edge` | Chuyển thể API → UI | `code="VIP100"`, biên chạm trần `uses = L = 2` (`max=2`), giỏ hàng `400,000 ₫` | Báo lỗi đã đạt giới hạn sử dụng (`400`), Tổng thanh toán giữ nguyên `400,000 ₫` | `tests/fr09-coupon.spec.ts` / `data/fr09-coupon.json` |
| `HW04-FR09-TC13` | `P09-TC-07` / SRS FR-08 & FR-09 (C4) | `negative` | Chuyển thể API → UI | Khách chưa đăng nhập (không có JWT) truy cập `/checkout` và bấm áp mã `BIGBUY` | Phải chặn truy cập `/checkout` hoặc từ chối áp mã khi thiếu JWT *(Phát hiện bug `/checkout` không kiểm tra đăng nhập và `/api/apply-coupon` trả `200 OK` không cần JWT)* | `tests/fr09-coupon.spec.ts` / `data/fr09-coupon.json` |

---

### 2.3. Pool C — FR-15: Quản lý sản phẩm CRUD (`Web Admin` — `http://localhost:5174`)

| ID HW04 | ID HW02 / Yêu cầu gốc | Phân loại | Nguồn chuyển đổi | Dữ liệu / Fixture chính | Expected Result (theo SRS FR-15) | File Test & Data |
| --- | --- | :---: | --- | --- | --- | --- |
| `HW04-FR15-TC01` | `P15-TC-04` / `P15-TC-01` | `positive` | Tái sử dụng UI (giải quyết `Q-06` bằng môi trường thật) | Tạo mới `name="P15 Product N"`, `price=100000`, `categoryId=1` (`Điện thoại`) | Tạo thành công (`200 OK`), hiển thị trên bảng ngay và sau khi reload; `GET /api/products` khớp đủ 5 trường | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |
| `HW04-FR15-TC02` | `P15-TC-24` | `positive` | Chuyển thể API → UI | Tạo mới `name="P15 Laptop Studio"`, `price=25000000`, `categoryId=2` (`Laptop`) | Lưu đúng `category_id = 2` (không rơi về mặc định `1`), hiển thị đúng trên bảng và sau reload | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |
| `HW04-FR15-TC03` | `P15-TC-02` | `positive` | Chuyển thể API → UI | Hai sản phẩm mẫu `P15 Product A` (`100000 ₫`) & `P15 Product B` (`200000 ₫`) | Bảng sản phẩm Admin hiển thị đầy đủ, chính xác thông tin A và B | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |
| `HW04-FR15-TC04` | `P15-TC-05` | `positive` | Tái sử dụng UI | Bấm Sửa dòng `P15 Product A` → đổi tên thành `P15 Product A edited` → Lưu | A đổi thành tên mới; **B phải giữ nguyên tên `P15 Product B` cả ngay trên UI trước reload lẫn sau reload** *(Phát hiện bug `fakeMassUpdatedProducts` ghi đè tên toàn bộ bảng UI)* | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |
| `HW04-FR15-TC05` | SRS FR-15 (Delete CRUD) / ghi chú `P15-TC-07` | `positive` | Bổ sung từ SRS FR-15 (trên bản ghi độc lập) | Bấm Xóa tại dòng sản phẩm độc lập `P15 Product A` (không có đơn hàng tham chiếu) | A biến mất khỏi bảng Admin ngay lập tức và sau khi reload; sản phẩm đối chứng B giữ nguyên | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |
| `HW04-FR15-TC06` | `P15-TC-10` | `edge` | Chuyển thể API → UI | Tạo sản phẩm với `name="A"` (biên dưới hợp lệ `length = 1`), `price=100000` | Tạo thành công, lưu và hiển thị đúng chuỗi 1 ký tự `"A"` | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |
| `HW04-FR15-TC07` | `P15-TC-14` | `edge` | Chuyển thể API → UI | Tạo sản phẩm với `name = "A".repeat(255)` (biên trên hợp lệ `length = 255`) | Tạo thành công, lưu đầy đủ 255 ký tự không bị cắt bớt | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |
| `HW04-FR15-TC08` | `P15-TC-15` | `edge` | Chuyển thể API → UI | Tạo sản phẩm với `name = "A".repeat(256)` (vượt biên `max + 1 = 256`) | Phải chặn hoặc từ chối tên dài 256 ký tự *(Phát hiện bug thiếu validate `maxLength <= 255` ở cả UI và Backend)* | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |
| `HW04-FR15-TC09` | `P15-TC-20` | `edge` | Chuyển thể API → UI | Tạo sản phẩm với `price="1"` (số nguyên dương nhỏ nhất `> 0`) | Tạo thành công, hiển thị `"1 ₫"` và lưu `price = 1` trong DB | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |
| `HW04-FR15-TC10` | `P15-TC-31` / `P15-TC-19` | `edge` | Tái sử dụng UI | Tạo sản phẩm với `price="0"` (biên không dương `price = 0`) | Phải từ chối vì đặc tả yêu cầu `price > 0` *(Phát hiện bug thiếu validate `price > 0`, cho phép tạo sản phẩm giá `0 ₫`)* | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |
| `HW04-FR15-TC11` | `P15-TC-18` | `negative` | Chuyển thể API → UI | Tạo sản phẩm với `price="-1"` (giá âm) | Phải từ chối giá âm *(Phát hiện bug UI/API cho phép lưu sản phẩm có `price = -1`)* | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |
| `HW04-FR15-TC12` | `P15-TC-30` / `P15-TC-09` | `negative` | Tái sử dụng UI | Bỏ trống ô `Tên sản phẩm` (`name=""`), nhập `price="100000"`, bấm Lưu | Thuộc tính HTML5 `required` chặn submit form, không gọi `POST /api/products`, số lượng sản phẩm không tăng | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |
| `HW04-FR15-TC13` | `P15-TC-21` | `negative` | Chuyển thể API → UI | Nhập `name="P15 Missing Price Product"`, bỏ trống ô `Giá tiền` (`price=""`) | Theo SRS (Giá bắt buộc và `> 0`), phải chặn hoặc báo lỗi *(Phát hiện bug ô Giá tiền thiếu `required` và API lưu giá rỗng)* | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |
| `HW04-FR15-TC14` | `P15-TC-27` | `negative` | Chuyển thể API → UI | Sửa sản phẩm `P15 Product A` (`100000 ₫`) thành `price="0"` | Phải từ chối cập nhật giá về `0`, giữ nguyên giá `100000 ₫` *(Phát hiện bug `PUT /api/products/:id` cho phép cập nhật giá `= 0`)* | `tests/fr15-products.spec.ts` / `data/fr15-products.json` |

---

## 3. Danh mục Test Cases HW02 KHÔNG THỂ hoặc KHÔNG NÊN Automate qua Web UI

Dưới đây là phân tích kỹ thuật cụ thể dựa trên mã nguồn thực tế của `frontend-web`, `frontend-admin` và `backend` giải thích vì sao một số test case trong HW02 không đưa vào bộ kịch bản E2E Web UI:

### 3.1. Nhóm 1 — Ca kiểm thử cấu trúc JSON / Header / Tham số bảo mật API bị tầng Giao diện Web chặn hoặc ghi đè trước khi gửi Request
*(Thuộc phạm vi API Integration / API Security Testing, không thể tái hiện trung thực bằng thao tác người dùng chuẩn trên trình duyệt nếu không can thiệp sửa DOM hoặc chặn/sửa gói tin mạng)*

| Feature | Mã TC HW02 | Mô tả ca kiểm thử gốc | Lý do kỹ thuật không Automate qua Web UI |
| --- | --- | --- | --- |
| **FR-04** | `P04-TC-13` | Gửi `PUT /api/users/me` với header `Authorization: Bearer invalid-token` | Trong `frontend-web/src/context/AuthContext.jsx` (dòng 13–20), ngay khi trang tải lên với token sai cấu trúc, lệnh `GET /api/users/me` trả `403` khiến `AuthContext` tự động gọi `logout()`, xóa token và chuyển `/profile` về thông báo `"Vui lòng đăng nhập"`. Người dùng không còn form hay nút `"Cập nhật"` để kích hoạt request `PUT` kèm token lỗi từ UI. |
| **FR-04** | `P04-TC-14`, `P04-TC-15` | Leo thang đặc quyền (`"role": "admin"`) và IDOR (`"id": B, "user_id": B`) trong JSON body của `PUT /api/users/me` | Trong `frontend-web/src/pages/Profile.jsx` (dòng 51–55), hàm `handleUpdate` chỉ đóng gói cứng đúng 3 trường `{ name, phone, shipping_address }`. Giao diện không có bất kỳ trường nhập `role` hay `user_id` nào; lỗ hổng Mass Assignment (`server.js` dòng 124) chỉ khai thác được khi gọi thẳng REST API. |
| **FR-04** | `P04-TC-18`, `P04-TC-19` | JSON body bỏ hẳn khóa `phone` hoặc truyền `"phone": null` | State `phone` trên React (`useState(user?.phone \|\| "")`) gắn với `<input type="text">` nên luôn serialize thành kiểu chuỗi (`string`), không thể tạo payload mất key (`undefined`) hoặc `null` từ thao tác gõ phím trên UI. |
| **FR-09** | `P09-TC-08`, `P09-TC-32` | Gửi `POST /api/apply-coupon` kèm JWT sai cấu trúc (`not-a-jwt`) hoặc JWT đã hết hạn (`expired`) | Trong `frontend-web/src/pages/Checkout.jsx` (dòng 28–32), lệnh `axios.post('/api/apply-coupon', ...)` không đính kèm header `Authorization` riêng mà phụ thuộc vào `axios.defaults` của `AuthContext`; khi token hỏng/hết hạn, `AuthContext` tự động xóa header ngay lúc khởi tạo trang nên không thể kiểm thử xác thực JWT ở tầng API thông qua UI. |
| **FR-09** | `P09-TC-27`, `P09-TC-29`, `P09-TC-30` | Gửi `POST /api/apply-coupon` thiếu hẳn key `code`, giữ khoảng trắng `" BIGBUY "`, hoặc chữ thường `"bigbuy"` | Trong `Checkout.jsx` (dòng 23, 29, 118), nút `"Áp dụng"` bị `disabled={!couponCode.trim()}` khi chuỗi rỗng/toàn khoảng trắng, và trước khi gửi API giao diện luôn chuẩn hóa `code: couponCode.trim().toUpperCase()`. Do đó UI đã biến đổi dữ liệu trước khi chạm tới Backend, che khuất hành vi xử lý chuỗi thô của API. |
| **FR-09** | `P09-TC-31` | Bất đồng danh tính giữa `JWT (user 2)` và `body.user_id = 1` | `Checkout.jsx` (dòng 31) lấy trực tiếp `user_id: user?.id` từ phiên đăng nhập hiện tại của `AuthContext`. Người dùng trên trình duyệt không thể gửi chéo `user_id` của tài khoản khác nếu không dùng proxy sửa gói tin. |
| **FR-15** | `P15-TC-17`, `P15-TC-28` | `POST` bỏ hẳn key `name`; `PUT` bỏ hẳn key `price` (kiểm thử partial body) | Trong `frontend-admin/src/App.jsx` (dòng 95–102, 109, 117), `productForm` luôn giữ cấu trúc đủ các khóa `{ id, name, price, description, imageUrl, category_id }`, nên form UI luôn gửi full JSON object chứ không thể sinh payload khuyết khóa. |
| **FR-15** | `P15-TC-22`, `P15-TC-23`, `P15-TC-29` | Thiếu `category_id` hoặc truyền `category_id = 999999` không thuộc danh mục hiện có | Trên Web Admin (`App.jsx` dòng 528–543), danh mục là thẻ `<select>` nạp động từ `GET /api/categories` (`id = 1, 2, 3`) và khởi tạo mặc định `category_id: 1`. Người dùng thao tác UI không thể bỏ chọn hoàn toàn `<select>` cũng như không thể chọn `999999` khi `<option>` đó không tồn tại trên DOM. |

---

### 3.2. Nhóm 2 — Ca kiểm thử phụ thuộc Đồng hồ Hệ thống phía Server (`Server-side Clock`) không có Test Hook
| Feature | Mã TC HW02 | Mô tả ca kiểm thử gốc | Lý do kỹ thuật không Automate qua Web UI |
| --- | --- | --- | --- |
| **FR-09** | `P09-TC-23`, `P09-TC-24`, `P09-TC-25`, `P09-TC-26` | Kiểm thử giá trị biên thời gian sát thời điểm hết hạn `expired_at`: `t = E - 2ε`, `E - ε`, `E`, `E + ε` | Phép so sánh hạn dùng mã giảm giá diễn ra hoàn toàn trong tiến trình Node.js của Backend (`const now = new Date()` tại `backend/server.js` dòng 380). API `page.clock` của Playwright chỉ giả lập thời gian trong trình duyệt chứ không tác động được tới tiến trình `node server.js` chạy độc lập; đồng thời Quy tắc 1 cấm sửa code SUT để chèn clock hook và không nên đổi đồng hồ hệ điều hành thật của máy chạy test. Nhóm này cũng đang ở trạng thái `BVA-Symbolic / Needs Clarification (Q-02)` từ HW02. |

---

### 3.3. Nhóm 3 — Ca Trạng thái CSDL không thể đạt tới qua Luồng UI hợp lệ hoặc Trùng lặp với Ca UI đã chọn
| Feature | Mã TC HW02 | Mô tả ca kiểm thử gốc | Lý do kỹ thuật không đưa thêm vào Suite Web UI |
| --- | --- | --- | --- |
| **FR-09** | `P09-TC-19`, `P09-TC-22` | Áp mã khi số lượt đã dùng vượt trần `uses = L + 1` (`BIGBUY uses=2`, `VIP100 uses=3`) | Qua luồng Web UI thông thường, ngay khi chạm trần `uses = L` (`TC11`, `TC12`), API `/api/apply-coupon` đã từ chối nên `couponResult = null` và Checkout không gọi `/api/coupon-usage` thêm nữa. Trạng thái `uses = L + 1` chỉ phục vụ kiểm thử phòng vệ tầng DB/API, không tăng thêm độ phủ luồng giao diện so với biên `uses = L`. |
| **FR-15** | `P15-TC-03`, `P15-TC-06`, `P15-TC-11`, `P15-TC-12`, `P15-TC-13`, `P15-TC-16`, `P15-TC-25`, `P15-TC-26`, `P15-TC-35` | Đọc chi tiết `GET /api/products/:id` (Web Admin không có màn hình Product Detail riêng) và các điểm lân cận phụ (`len = 2, 253, 254, 257` hoặc lặp lại cùng biên tên trên `PUT`) | Web Admin (`http://localhost:5174`) chỉ có bảng danh sách + form Thêm/Sửa ngay trên cùng một trang, không có trang xem chi tiết riêng theo ID. Các điểm biên đại diện quan trọng nhất (`len = 0, 1, 255, 256`, `price = -1, 0, 1`, `Update isolation`, `Update price = 0`) đã được phủ đầy đủ trong 14 ca `HW04-FR15-TC01..14`; giữ bộ UI tinh gọn, tránh chạy lặp tốn thời gian trên 3 trình duyệt mà không mở rộng thêm lớp lỗi mới. |

---

### 3.4. Nhóm 4 — Ca Exploratory / Chưa xác định Oracle Nghiệp vụ (`Needs Clarification` từ HW02)
*(Tuân thủ nguyên tắc không tự suy đoán expected result để gán Pass/Fail tự động khi SRS chưa quy định)*

| Feature | Mã TC HW02 | Mô tả ca kiểm thử gốc | Lý do giữ ngoài bộ Assertion Tự động |
| --- | --- | --- | --- |
| **FR-04** | `P04-TC-20`, `P04-TC-21`, `P04-TC-22` | `shipping_address=""`, `phone=" 0912345667 "`, `name="A"*1000` | SRS FR-04 chưa quy định chính sách trim khoảng trắng cho SĐT, độ dài tối đa của `name`, hay `shipping_address` có bắt buộc khác rỗng hay không (`Q-01`, `Q-02`, `Q-03` ở HW02). Riêng `name=""` và `name="   "` đã được bổ sung kiểm thử trên UI tại `HW04-FR04-TC14` và `HW04-FR04-TC15` sau bước Human Review. |
| **FR-09** | `P09-TC-09`, `10`, `12`, `13`, `14`, `16` & `P09-TC-17`, `P09-TC-28` | Các điểm lân cận giả định bước tiền tệ `δ = 1 ₫` (`499998`, `499999`, `500001`, `299998`, `299999`, `300001`), làm tròn số lẻ `300001 × 10% = 30000.1` (`TC-17`), và chuỗi mã rỗng `""` (`TC-28`) | Ở HW02 các ca lân cận `±1 ₫` và làm tròn phần thập phân đang chờ làm rõ đơn vị tiền tệ nhỏ nhất & quy tắc làm tròn (`P09-Q-01`). Thay vì dùng giả định `δ = 1 ₫`, HW04 đã kiểm thử chính xác **điểm biên bằng ngưỡng `T = min_order_amount`** (`500,000 ₫` ở `TC05` và `300,000 ₫` ở `TC06`) và điểm dưới ngưỡng số tròn (`400,000 ₫` ở `TC10`) hoàn toàn xác định theo SRS. |
| **FR-15** | `P15-TC-07` (trên sản phẩm có liên kết), `P15-TC-08`, `P15-TC-32`, `P15-TC-33`, `P15-TC-34` | Xóa sản phẩm đang tham chiếu đơn hàng (`Q-04`), giá thực sát 0 `±ε` (`Q-01`), tên toàn khoảng trắng `"   "` (`Q-02`), `GET` ID không tồn tại (`Q-05`) | Thiếu hợp đồng đặc tả trong SRS về khóa ngoại đơn hàng khi xóa, kiểu số thực/nguyên của giá, xử lý chuỗi toàn dấu cách và mã phản hồi khi không tìm thấy ID. Riêng chức năng Xóa CRUD cơ bản đã được kiểm chứng an toàn trên bản ghi sản phẩm mới độc lập ở `HW04-FR15-TC05`. |
