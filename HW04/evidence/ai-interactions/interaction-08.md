# AI Interaction Log #08 — Sinh bản nháp v1 `fr15-products.spec.ts`, Commit #7 & Chạy kiểm chứng trên Chromium

## 1. Metadata
- **Interaction ID:** `AI-008` (`#08`)
- **Tool / Model:** Google Antigravity IDE (Gemini)
- **ISO Timestamp:** `2026-11-18T10:57:00+07:00`
- **Phase / Step:** Bước 8 — Sinh script data-driven bản nháp v1 cho Feature C (FR-15 Quản lý sản phẩm CRUD - Web Admin), tạo Git Commit `.spec.ts` thứ 7, chạy thực nghiệm trên Chromium và phân tích tách bạch lỗi/hạn chế script v1 với Bug thật của SUT phục vụ Human Review

---

## 2. Nguyên văn Prompt của User

```text
Sinh script Data-Driven bản nháp v1 cho Feature FR-15 Quản lý sản phẩm CRUD - Web Admin:

1. Dựa trên `HW04/data/fr15-products.json` và `HW04/pages/admin-products.page.ts`, hãy viết test suite data-driven trong `HW04/tests/fr15-products.spec.ts` bao phủ đầy đủ >= 12 test cases CRUD sản phẩm trên Web Admin (tạo mới hợp lệ, đọc/tìm kiếm, cập nhật thông tin/giá/tồn kho, xóa sản phẩm, và các ca biên/âm tính như giá <= 0, tồn kho âm, tên rỗng/quá dài, thiếu danh mục...).
2. Commit bản nháp v1 (Commit `.spec.ts` thứ 7):
   `git add HW04/tests/fr15-products.spec.ts`
   `git commit -m "test(fr15): create initial data-driven admin product CRUD test suite"`
3. Chạy thử trên `chromium` và báo cáo kết quả chạy thử, chỉ rõ các vấn đề của script v1 (ví dụ: xử lý `window.confirm` khi xóa, phân trang/tìm kiếm sản phẩm vừa tạo trong bảng, đụng độ tên sản phẩm khi chạy song song...) tách biệt với các lỗi validation thật của Web Admin EShop để tôi review.
Ghi log tương tác AI #08.
```

---

## 3. Tóm tắt chi tiết Output & Thay đổi của AI

### 3.1. Triển khai & Commit `.spec.ts` thứ 7 (Draft v1 cho FR-15)
- Đã đọc toàn bộ 14 test cases từ `HW04/data/fr15-products.json`.
- Viết `HW04/tests/fr15-products.spec.ts` (307 dòng) bao phủ đầy đủ 4 thao tác CRUD trên Web Admin (`create`, `read_list`, `update`, `delete`):
  - **Arrange:** Đăng nhập Web Admin (`admin@eshop.com` / `Admin123!`), mở tab Sản phẩm, seed dữ liệu mẫu độc lập A và B qua `createProductViaApi` nếu ca test yêu cầu.
  - **Act:** Tương tác với form Web Admin thông qua các hàm `submitCreateProduct`, `startEditProductByName`, `submitEditProduct`, `deleteProductByName` trong Page Object `AdminProductsPage`.
  - **Assert:** Kiểm chứng 3 lớp: mã phản hồi API (`expectedApiStatus`), bảng dữ liệu Web Admin (`readRowByName`, `priceText`), và kiểm tra độ bền vững sau khi F5 (`reloadAndOpenProductsTab`).
- Kiểm tra `npm run typecheck` đạt 0 lỗi.
- Đã tạo Git commit `.spec.ts` thứ 7:
  - **Commit hash:** `b0cfed8`
  - **Message:** `test(fr15): create initial data-driven admin product CRUD test suite`

---

## 4. Kết quả Chạy Thực tế trên Chromium

Lệnh chạy: `npx playwright test tests/fr15-products.spec.ts --project=chromium`
- **Tổng số ca chạy:** `14 test cases`
- **Thời gian chạy:** `16.9s` (1 worker)
- **Kết quả tổng thể:** **8 Passed / 6 Failed**

### 4.1. Danh sách 8 ca PASS
1. `HW04-FR15-TC01` (`positive`): Thêm sản phẩm nominal ("P15 Product N", giá 100000 ₫, cat 1) thành công và bền vững sau F5. (969ms)
2. `HW04-FR15-TC02` (`positive`): Thêm sản phẩm danh mục Laptop ("P15 Laptop Studio", giá 25000000 ₫) thành công. (863ms)
3. `HW04-FR15-TC03` (`positive`): Đọc danh sách hiển thị đúng cả hai sản phẩm mẫu A và B. (836ms)
4. `HW04-FR15-TC05` (`positive`): Xóa sản phẩm độc lập A khỏi bảng, B không bị ảnh hưởng, A biến mất bền vững sau F5. (1.0s)
5. `HW04-FR15-TC06` (`edge`): Thêm sản phẩm biên dưới độ dài tên = 1 ký tự ("A") thành công. (891ms)
6. `HW04-FR15-TC07` (`edge`): Thêm sản phẩm biên trên độ dài tên = 255 ký tự thành công, không bị cắt bớt. (875ms)
7. `HW04-FR15-TC09` (`edge`): Thêm sản phẩm biên giá nguyên dương nhỏ nhất = 1 ₫ thành công. (956ms)
8. `HW04-FR15-TC12` (`negative`): Bỏ trống Tên sản phẩm -> Trình duyệt chặn submit qua HTML5 `required` (`outcome.submitted = false`, `nameValidationMessage.length > 0`). (758ms)

---

## 5. Phân tích Tách bạch Hạn chế Script v1 vs Bug Thật của SUT

### 5.1. Nhóm 1: Các Hạn chế trong Script Bản nháp v1
1. **Hard assertions gây dừng sớm (Early Abort):** Khi gặp các lỗi validation của SUT (nhận HTTP 200 thay vì 400), script dừng ngay tại dòng 156 trước khi chụp ảnh giao diện sau F5 hay kiểm tra xem bản ghi bẩn đã lưu vào Database SQLite hay chưa. Cần chuyển sang `expect.soft(...)`.
2. **Rủi ro đụng độ dữ liệu tĩnh khi chạy đa trình duyệt / nhiều worker:**
   - Script v1 dùng trực tiếp tên cứng từ JSON (ví dụ "P15 Product N", "P15 Laptop Studio", "A", etc.). Khi chạy lần lượt trên Firefox và WebKit, bảng sản phẩm sẽ bị tích lũy trùng lặp nhiều dòng cùng tên, khiến `rowByExactName(productName).count()` có thể > 1.
   - Cần áp dụng fixture tiền tố `withRunPrefix` để cô lập tên sản phẩm theo từng worker/browser run mà vẫn bảo toàn độ dài kiểm thử biên (1, 255, 256 ký tự).
3. **Che khuất bằng chứng UI Bug tại TC04:**
   - Ở `TC04`, do dùng hard assertion, test dừng ngay khi assert tên B trước reload. Ta chưa kiểm chứng được việc sau khi F5 thì tên B có tự khôi phục lại không (phơi bày rõ sự khác biệt giữa state React bị lỗi vs Database SQLite không bị sửa).

### 5.2. Nhóm 2: 6 Bug Nghiệp vụ Thật của EShop SUT trên Web Admin (FR-15)

| Mã TC | Phân loại | Tên ca kiểm thử | Kết quả Thực tế (Actual) | Kỳ vọng Đặc tả SRS (Expected) | Vị trí Bug trong Mã nguồn SUT |
| --- | --- | --- | --- | --- | --- |
| `HW04-FR15-TC04` | `positive` | Sửa tên sản phẩm A — kiểm tra cô lập sản phẩm B | Khi bấm Lưu A, **tên sản phẩm B trên bảng UI bị đổi luôn thành tên A** (`rowB === null`). | Tên sản phẩm B phải giữ nguyên ("P15 Product B"). | `frontend-admin/src/App.jsx` dòng 110–114:<br>`const fakeMassUpdatedProducts = products.map((p) => ({ ...p, name: productForm.name })); setProducts(fakeMassUpdatedProducts);`<br>Code admin cố tình ghi đè thuộc tính `name` của TOÀN BỘ sản phẩm trong state React thành tên sản phẩm vừa sửa! |
| `HW04-FR15-TC08` | `edge` | Thêm sản phẩm tên dài vượt biên 256 ký tự | SUT chấp nhận (HTTP 200 OK), lưu tên 256 ký tự vào SQLite. | Phải từ chối hoặc chặn (HTTP 400) theo giới hạn 255 ký tự của SRS. | Cả `frontend-admin/src/App.jsx` (input thiếu `maxLength="255"`) và `backend/server.js` dòng 167 (`POST /api/products`) đều không kiểm tra độ dài tên. |
| `HW04-FR15-TC10` | `edge` | Thêm sản phẩm giá bằng 0 | SUT chấp nhận (HTTP 200 OK), lưu sản phẩm giá 0 ₫ vào SQLite. | Phải từ chối (HTTP 400) theo đặc tả giá phải > 0. | Cả `frontend-admin` (input thiếu `min="1"`) và `server.js` dòng 167 đều không kiểm tra `price > 0`. |
| `HW04-FR15-TC11` | `negative` | Thêm sản phẩm giá âm (-1 ₫) | SUT chấp nhận (HTTP 200 OK), lưu giá -1 ₫ vào SQLite. | Phải từ chối (HTTP 400) theo đặc tả giá phải > 0. | `server.js` dòng 167 lưu trực tiếp `price` nhận từ request body mà không validate giá trị dương. |
| `HW04-FR15-TC13` | `negative` | Thêm sản phẩm bỏ trống Giá tiền (`price = ""`) | SUT chấp nhận (HTTP 200 OK), lưu sản phẩm với giá rỗng vào SQLite. | Phải từ chối (HTTP 400) vì Giá là trường bắt buộc. | `frontend-admin/src/App.jsx` dòng 501: Ô input `Giá tiền` không có thuộc tính `required` và backend không validate. |
| `HW04-FR15-TC14` | `negative` | Cập nhật sản phẩm A sửa Giá tiền thành 0 | SUT chấp nhận (HTTP 200 OK), cập nhật giá A thành 0 trong SQLite. | Phải từ chối (HTTP 400). | `backend/server.js` dòng 179 (`PUT /api/products/:id`) không kiểm tra giá > 0 khi cập nhật. |
