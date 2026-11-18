# AI Interaction Log #02 — Thiết kế Data-Driven Test Cases (`HW04/data/*.json`) & Ánh xạ HW02 → HW04

## 1. Metadata
- **Interaction ID:** `AI-002` (`#02`)
- **Tool / Model:** Google Antigravity IDE (Gemini)
- **ISO Timestamp:** `2026-11-18T08:42:30+07:00`
- **Phase / Step:** Bước 2 — Phân tích test design HW02 + source code Web UI/Backend thực tế, xây dựng bộ dữ liệu kiểm thử JSON cho 3 features và tài liệu `docs/test-case-mapping.md`

---

## 2. Nguyên văn Prompt của User

```text
Hãy đọc:
1. Các tài liệu test cases tôi đã thiết kế ở HW02 tại:
   - `D:\HCM Ú\Năm 4\Testing\23120393_HW04_AI_Automation\HW04\features\FR-04 Quản lý hồ sơ cá nhân\test_cases.md`
   - `D:\HCM Ú\Năm 4\Testing\23120393_HW04_AI_Automation\HW04\features\FR-09 Mã giảm giá\test_cases.md`
   - `D:\HCM Ú\Năm 4\Testing\23120393_HW04_AI_Automation\HW04\features\FR-15 Quản lý sản phẩm\test_cases.md`
2. Source code giao diện thực tế trong `frontend-web/src` (trang Profile, Cart/Checkout) và `frontend-admin/src` (trang Quản lý sản phẩm) cùng `backend/` để biết chính xác các trường input đang có trên Web UI.

Thực hiện các việc sau:
1. Với MỖI feature (FR-04, FR-09, FR-15), chọn từ 12 đến 15 test cases có giá trị kiểm thử cao nhất và thực thi được end-to-end trên Web UI, đảm bảo có đủ 3 nhóm: Positive, Negative, và Boundary/Edge cases.
2. Lưu dữ liệu test vào 3 file JSON riêng biệt (không để bất kỳ dữ liệu cứng nào trong code test sau này):
   - `HW04/data/fr04-profile.json`
   - `HW04/data/fr09-coupon.json`
   - `HW04/data/fr15-products.json`
   Mỗi bản ghi JSON cần có: `tcId`, `hw02Ref`, `title`, `category` (`positive` | `negative` | `edge`), `precondition`, `input`, `expectedUiResult`, `expectedApiStatus`, `expectedPersistence`.
3. Cập nhật đầy đủ `HW04/docs/test-case-mapping.md`:
   - Bảng ánh xạ từ TC của HW02 sang TC Automation của HW04.
   - Mục riêng liệt kê rõ những test cases trong HW02 KHÔNG THỂ hoặc KHÔNG NÊN automate qua Web UI (ví dụ các ca chỉ test payload API thuần túy bị UI chặn, hoặc ca cần thay đổi đồng hồ hệ thống server nếu không có hook...) kèm giải thích kỹ thuật thuyết phục theo đúng yêu cầu đề bài.

Ghi log tương tác AI #02 và tóm tắt số lượng Positive / Negative / Edge của từng file JSON để tôi review.
```

---

## 3. Tóm tắt chi tiết Output & Thay đổi của AI

### 3.1. Tài liệu & Source Code đã khảo sát (Read-only)
1. **Bộ Test Cases từ HW02 (tổng 89 ca gốc):**
   - `HW04/features/FR-04 Quản lý hồ sơ cá nhân/test_cases.md` (22 ca: `P04-TC-01` → `P04-TC-22`).
   - `HW04/features/FR-09 Mã giảm giá/test_cases.md` (32 ca: `P09-TC-01` → `P09-TC-32`).
   - `HW04/features/FR-15 Quản lý sản phẩm/test_cases.md` (35 ca: `P15-TC-01` → `P15-TC-35`).
2. **Đặc tả hệ thống (`README.md` — SRS v2.0) & Source Code SUT thực tế:**
   - `frontend-web/src/pages/Profile.jsx`, `Cart.jsx`, `Checkout.jsx`, `Login.jsx`, `Home.jsx`, `App.jsx`, `context/AuthContext.jsx`, `context/CartContext.jsx`.
   - `frontend-admin/src/App.jsx`.
   - `backend/server.js`, `backend/database.js`.
3. **Các điểm khác biệt / lỗi tiềm ẩn giữa SUT và SRS được đối chiếu để chọn ca kiểm thử giá trị cao:**
   - **FR-04:** `Profile.jsx` dùng regex `/^[1-9][0-9]{8,9}$/` khiến mọi SĐT hợp lệ bắt đầu bằng `0` (`10–11` số) bị chặn ngay trên UI, ngược lại cho phép SĐT sai tiền tố (`1912345667`) và SĐT chỉ dài 9 chữ số bắt đầu khác `0` (`912345678`) lưu thẳng vào DB.
   - **FR-09:** `server.js` tính sai giảm giá phần trăm `total * (1 - discount_value)`, dùng toán tử `>` thay vì `>=` cho `min_order_amount` (lỗi biên tại đúng `500,000` và `300,000`), và cho phép khách chưa đăng nhập truy cập `/checkout` áp dụng mã không cần JWT.
   - **FR-15:** `frontend-admin/src/App.jsx` có lỗi `fakeMassUpdatedProducts` ghi đè tên tất cả sản phẩm trên bảng UI ngay sau khi sửa 1 sản phẩm; đồng thời cả UI lẫn API đều thiếu kiểm tra `name.length <= 255`, thiếu `required` ở ô `Giá tiền`, và cho phép lưu `price = 0` hoặc `price = -1`.

### 3.2. Các file dữ liệu JSON đã cập nhật (Tổng 40 Test Cases E2E Web UI)
Đã kiểm tra cú pháp JSON, đầy đủ 9 trường bắt buộc (`tcId`, `hw02Ref`, `title`, `category`, `precondition`, `input`, `expectedUiResult`, `expectedApiStatus`, `expectedPersistence`), tính duy nhất của `tcId`, và độ dài chính xác chuỗi biên (`1`, `255`, `256` ký tự):
1. **`HW04/data/fr04-profile.json` — 13 test cases:** `3 positive`, `6 negative`, `4 edge`.
2. **`HW04/data/fr09-coupon.json` — 13 test cases:** `3 positive`, `5 negative`, `5 edge`.
3. **`HW04/data/fr15-products.json` — 14 test cases:** `5 positive`, `4 negative`, `5 edge`.

### 3.3. Cập nhật Tài liệu Ánh xạ & Log
1. **Cập nhật `HW04/docs/test-case-mapping.md`**:
   - Bảng thống kê tổng hợp và 3 bảng ánh xạ chi tiết HW02 → HW04 cho `FR-04`, `FR-09`, `FR-15`.
   - Mục phân tích chuyên sâu 4 nhóm test case từ HW02 không thể / không nên automate qua Web UI (kèm tham chiếu dòng code cụ thể trong `AuthContext.jsx`, `Profile.jsx`, `Checkout.jsx`, `frontend-admin/src/App.jsx`, `backend/server.js`).
2. **Tạo mới `HW04/evidence/ai-interactions/interaction-02.md`**: Ghi nhận nhật ký tương tác #02 này.

### 3.4. Tuân thủ ràng buộc
- Không sửa bất kỳ dòng code nào của SUT; chưa viết code `.spec.ts`; không chạy `git commit`.
