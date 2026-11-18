# AI Interaction Log #03 — Triển khai Fixtures, Data Preparation Helpers, Page Objects (POM) & Commit Hạ tầng

## 1. Metadata
- **Interaction ID:** `AI-003` (`#03`)
- **Tool / Model:** Google Antigravity IDE (Gemini)
- **ISO Timestamp:** `2026-11-18T09:44:10+07:00`
- **Phase / Step:** Bước 3 — Phân tích DOM thực tế của Web User / Web Admin, hiện thực `prepare-test-data.ts`, `test-fixtures.ts`, 4 Page Objects trong `HW04/pages/` và tạo Git commit khởi tạo hạ tầng

---

## 2. Nguyên văn Prompt của User

```text
Hãy đọc kỹ các file JSX/TSX của `frontend-web` (Login, Profile, Product/Cart/Checkout) và `frontend-admin` (Admin Login, Product Management CRUD) để nắm chính xác cấu trúc DOM, nhãn tiếng Việt/tiếng Anh, thuộc tính `name`/`id`/`placeholder`/`role` và các endpoint API liên quan.

Hãy triển khai:
1. `HW04/scripts/prepare-test-data.ts` và `HW04/fixtures/test-fixtures.ts`:
   - Có helper gọi API hoặc reset/seed dữ liệu cần thiết (ví dụ: tạo tài khoản test riêng cho từng browser worker để test FR-04 không làm hỏng thông tin user của ca khác; đảm bảo có sẵn giỏ hàng và các mã coupon test cho FR-09; tạo dữ liệu sản phẩm có tiền tố theo browser/run cho FR-15).
   - Nhớ rằng chúng ta chỉ gọi API công khai hoặc seed chuẩn bị môi trường test, TUYỆT ĐỐI KHÔNG sửa code trong `backend/` hay `frontend-*`.
2. Hoàn thiện các class Page Object trong `HW04/pages/`:
   - `login.page.ts` (hỗ trợ đăng nhập Web User và Web Admin)
   - `profile.page.ts` (đọc/cập nhật thông tin hồ sơ cá nhân, đổi mật khẩu nếu có, lấy thông báo lỗi/thành công)
   - `checkout.page.ts` (thêm sản phẩm vào giỏ, nhập mã giảm giá, nhấn áp dụng, đọc tạm tính / số tiền giảm / tổng cộng / thông báo lỗi)
   - `admin-products.page.ts` (mở form thêm sản phẩm, tìm kiếm/lọc, sửa, xóa sản phẩm, đọc dữ liệu dòng trong bảng và thông báo)
   Ưu tiên dùng resilient locators của Playwright (`getByRole`, `getByLabel`, `getByPlaceholder`, `locator` gắn ngữ nghĩa rõ ràng), áp dụng nguyên lý DRY.

Ghi log tương tác AI #03 và tạo Git commit khởi tạo hạ tầng (chưa đụng tới `.spec.ts`):
`git add HW04/.env.example HW04/.gitignore HW04/package*.json HW04/playwright.config.ts HW04/data HW04/pages HW04/fixtures HW04/scripts HW04/docs/environment.md HW04/docs/test-case-mapping.md`
rồi commit với message: `chore(hw04): scaffold playwright config, external test data, and page objects`.
```

---

## 3. Tóm tắt chi tiết Output & Thay đổi của AI

### 3.1. Khảo sát Cấu trúc DOM thực tế của SUT (Read-only)
Đã đọc toàn bộ `Login.jsx`, `Profile.jsx`, `Home.jsx`, `ProductDetail.jsx`, `Cart.jsx`, `Checkout.jsx`, `Register.jsx`, `App.jsx` (`frontend-web`) và `App.jsx` (`frontend-admin`), ghi nhận các đặc điểm DOM quan trọng để tránh lỗi locator:
- **Nhãn `<label>` không gắn `htmlFor`/`id`:** Trên `Login.jsx` (`Username`, `Mật khẩu`) và `Profile.jsx` (`Email (Không đổi)`, `Họ Tên`), thẻ `<label>` nằm ngang hàng với `<input>` mà không có `for`/`id`, nên nếu gọi `getByLabel()` trực tiếp sẽ trượt. Đã xử lý bằng semantic container `form.locator('div', { has: page.locator('label', { hasText: ... }) }).getByRole('textbox')`.
- **Các input có `placeholder` chuẩn:** `VD: 0912345678`, `Nhập địa chỉ của bạn` (`Profile.jsx`); `Tìm kiếm...`, `Nhập mã giảm giá...` (`Home.jsx`, `Checkout.jsx`); `Email`, `Password`, `Tên sản phẩm`, `Giá tiền`, `URL Ảnh`, `Mô tả` (`frontend-admin/src/App.jsx`) → dùng trực tiếp `getByPlaceholder()`.
- **Cơ chế phản hồi UI:** `Profile.jsx` và thao tác Sửa sản phẩm trên `frontend-admin` sử dụng `window.alert(...)` (`dialog` event), trong khi `Checkout.jsx` hiển thị inline message (`✅ ...` hoặc `p.text-red-600`).
- **Định vị bảng Sản phẩm Admin:** Phân biệt bảng sản phẩm chính với bảng xem trước CSV bằng `getByRole('table').filter({ has: getByRole('columnheader', { name: 'Tên SP' }) })` và khớp chính xác biểu thức chính quy `/^...$/` trên cột `td:nth-child(2)` để tên biên 1 ký tự `"A"` không khớp nhầm vào `"AirPods"`.

### 3.2. Các file đã triển khai & kiểm chứng
1. **`HW04/scripts/prepare-test-data.ts` (`TestDataManager` + CLI):**
   - Tạo user cô lập cho từng browser worker / ca test qua `POST /api/register` + `POST /api/login` + khởi tạo baseline qua `PUT /api/users/me`, tự dọn user + đơn hàng + lượt dùng coupon sau test.
   - Đảm bảo 4 mã seed (`SAVE10`, `BIGBUY`, `VIP100`, `EXPIRED`), hỗ trợ seed coupon đặc biệt `INACTIVE09` (`is_active = 0`), lập sẵn số lượt dùng `initialUsageCount` qua `POST /api/coupon-usage` và đọc số lượt dùng thực tế để hậu kiểm.
   - Hỗ trợ tạo sản phẩm kèm tiền tố theo browser/run và tự động xóa các sản phẩm mới sinh ra sau ca test.
   - Đã chạy kiểm chứng thực tế `npm run prepare:data` kết nối Backend `:3000` thành công.
2. **`HW04/fixtures/test-fixtures.ts`:**
   - Mở rộng `@playwright/test` cung cấp sẵn `dataManager`, `runPrefix` (`[<browser>-<id>]`), `loginPage`, `profilePage`, `checkoutPage`, `adminProductsPage`, `createScopedUser` (tự động teardown user sau test), và `withRunPrefix` (hỗ trợ giữ nguyên độ dài chính xác khi test biên 1 / 255 / 256 ký tự và tự dọn sản phẩm sau test).
3. **4 lớp Page Object trong `HW04/pages/`:**
   - `HW04/pages/login.page.ts` (`LoginPage`): Đăng nhập/xóa phiên cho cả Web User (`:5173/login`) và Web Admin (`:5174`).
   - `HW04/pages/profile.page.ts` (`ProfilePage`): Mở/reload trang `/profile`, đọc giá trị + trạng thái `disabled` của Email, điền form và bắt đồng bộ `dialog` + `PUT /api/users/me` không dùng `waitForTimeout`.
   - `HW04/pages/checkout.page.ts` (`CheckoutPage` + `parseVndAmount`): Thêm sản phẩm từ Trang chủ vào Giỏ hàng, đọc tạm tính, sang `/checkout`, áp mã giảm giá, đọc số tiền giảm / thành tiền / tổng cộng / lỗi và hoàn tất đặt hàng.
   - `HW04/pages/admin-products.page.ts` (`AdminProductsPage`): Chuyển tab `Sản phẩm`, Thêm / Đọc bảng / Sửa / Xóa sản phẩm theo tên khớp chính xác, bắt cả lỗi HTML5 `validationMessage` lẫn response `POST/PUT/DELETE /api/products`.
4. **Kiểm tra kiểu tĩnh:** `npm run typecheck` (`tsc --noEmit`) đạt **0 lỗi**.

### 3.3. Git Commit khởi tạo hạ tầng
- Stage đúng các file hạ tầng, dữ liệu ngoài, POM, fixtures, scripts và tài liệu thiết kế (hoàn toàn chưa đụng tới `HW04/tests/*.spec.ts` và không stage `backend/database.sqlite`), tạo commit `chore(hw04): scaffold playwright config, external test data, and page objects`.
