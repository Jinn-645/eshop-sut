# AI Interaction Log #06 — Sinh bản nháp v1 `fr09-coupon.spec.ts`, Commit #4 & Chạy kiểm chứng trên Chromium

## 1. Metadata
- **Interaction ID:** `AI-006` (`#06`)
- **Tool / Model:** Google Antigravity IDE (Gemini)
- **ISO Timestamp:** `2026-11-18T10:40:00+07:00`
- **Phase / Step:** Bước 6 — Sinh script data-driven bản nháp v1 cho Feature B (FR-09 Mã giảm giá), tạo Git Commit `.spec.ts` thứ 4, chạy thực nghiệm trên Chromium và phân tích tách bạch lỗi script v1 với Bug thật của SUT phục vụ Human Review

---

## 2. Nguyên văn Prompt của User

```text
Sinh script Data-Driven bản nháp v1 cho Feature B (FR-09 Mã giảm giá):

1. Dựa trên `HW04/data/fr09-coupon.json` và `HW04/pages/checkout.page.ts`, hãy viết test suite data-driven trong `HW04/tests/fr09-coupon.spec.ts` cho toàn bộ >= 12 test cases kiểm thử mã giảm giá (mã phần trăm, giảm tiền cố định, đơn tối thiểu BVA, mã hết hạn, hết lượt dùng, mã không tồn tại/khoảng trắng...).
2. Commit bản nháp v1 này (Commit `.spec.ts` thứ 4):
   `git add HW04/tests/fr09-coupon.spec.ts`
   `git commit -m "test(fr09): add initial data-driven discount coupon automation script"`
3. Chạy thử trên `chromium` và báo cáo chi tiết các ca Pass / Fail, tách bạch rõ lỗi của script v1 (ví dụ: giỏ hàng chưa đúng tổng tiền precondition, mã giới hạn lượt dùng bị cạn sau lần chạy đầu, cách parse chuỗi tiền tệ VNĐ...) với các Bug nghiệp vụ thật của EShop SUT để tôi review.
Ghi log tương tác AI #06.
```

---

## 3. Tóm tắt chi tiết Output & Thay đổi của AI

### 3.1. Triển khai & Commit `.spec.ts` thứ 4 (Draft v1 cho FR-09)
- Đã đọc toàn bộ 13 test cases từ `HW04/data/fr09-coupon.json`.
- Viết `HW04/tests/fr09-coupon.spec.ts` (214 dòng) cấu trúc theo 3 A's (Arrange - Act - Assert):
  - **Arrange:** Gọi `ensureStandardCoupons()` và `upsertCouponInTestDb()`, tạo tài khoản cô lập `createScopedUser` kèm seed `coupon_usage` tương ứng với `initialUsageCount`, đăng nhập và mở `/checkout` trực tiếp qua `gotoCheckoutDirectly(orderTotal)`.
  - **Act:** Gọi `applyCouponAndCapture(couponCode)` thu thập phản hồi API và thông báo UI; nếu `completeCheckout: true` thì gọi tiếp `confirmCheckoutAndCapture()`.
  - **Assert:** Kiểm chứng 4 tầng: Web-first UI (`isApplied`, `discountAmount`, `couponFinalAmount`, `grandTotal`), DOM visibility, API status code, và Database persistence (`orders`, `coupon_usage`).
- Kiểm tra `npm run typecheck` đạt 0 lỗi.
- Đã tạo Git commit `.spec.ts` thứ 4:
  - **Commit hash:** `07c1e9e`
  - **Message:** `test(fr09): add initial data-driven discount coupon automation script`

---

## 4. Kết quả Chạy Thực tế trên Chromium

Lệnh chạy: `npx playwright test tests/fr09-coupon.spec.ts --project=chromium`
- **Tổng số ca chạy:** `13 test cases`
- **Thời gian chạy:** `46.4s` (1 worker)
- **Kết quả tổng thể:** **6 Passed / 7 Failed**

### 4.1. Danh sách 6 ca PASS
1. `HW04-FR09-TC07` (`negative`): Mã không tồn tại `NO_SUCH_P09` -> Backend trả 404, UI hiện `"không tồn tại"`, không giảm tiền. (861ms)
2. `HW04-FR09-TC08` (`negative`): Mã bị vô hiệu hóa `INACTIVE09` (`is_active = 0`) -> Backend trả 404, UI hiện `"vô hiệu hóa"`. (682ms)
3. `HW04-FR09-TC09` (`negative`): Mã quá hạn `EXPIRED` (`expired_at = 2020-01-01`) -> Backend trả 400, UI hiện `"hết hạn"`. (679ms)
4. `HW04-FR09-TC10` (`negative`): Đơn 400K < min 500K của `BIGBUY` -> Backend trả 400, UI hiện `"tối thiểu"`. (704ms)
5. `HW04-FR09-TC11` (`edge`): `BIGBUY` chạm trần lượt dùng (`initialUsageCount = 1 = max`) -> Backend trả 400, UI hiện `"giới hạn"`. (766ms)
6. `HW04-FR09-TC12` (`edge`): `VIP100` chạm trần lượt dùng (`initialUsageCount = 2 = max`) -> Backend trả 400, UI hiện `"giới hạn"`. (697ms)

---

## 5. Phân tích Tách bạch Lỗi Script v1 vs Bug thật của SUT

### 5.1. Nhóm 1: Thất bại do Lỗi Thiết kế trong Script Bản nháp v1 (3 ca)
- **Các ca liên quan:** `HW04-FR09-TC01`, `HW04-FR09-TC03`, `HW04-FR09-TC04`
- **Hiện tượng lỗi:**
  `Error: expect(locator).toBeVisible() failed`
  `Locator: locator('div.bg-gray-50').filter({ hasText: 'Mã Giảm Giá' }).getByText(/^✅/)`
  `Timeout: 10000ms - element not found` tại dòng 153.
- **Nguyên nhân kỹ thuật trong script v1:**
  - Ở 3 ca này, `input.completeCheckout = true`. Trong giai đoạn **Act**, script đã gọi `confirmCheckoutAndCapture()`, nhấn nút "Xác Nhận Thanh Toán".
  - Khi thanh toán thành công, component `Checkout.jsx` của frontend lập tức unmount toàn bộ biểu mẫu thanh toán và chuyển sang render màn hình chúc mừng:
    ```jsx
    if (success) {
      return (<div className="text-center mt-10">
        <h2 className="text-3xl text-green-600 font-bold mb-4">Thanh toán thành công!</h2>
        ...
      </div>);
    }
    ```
  - Tuy nhiên, trong giai đoạn **Assert** tiếp theo, script v1 lại cố gắng assert `await expect(checkoutPage.couponSuccessText).toBeVisible()`. Vì component giỏ hàng / mã giảm giá đã bị unmount khỏi DOM, Playwright chờ hết timeout 10 giây rồi báo lỗi.
  - *Thực tế nghiệp vụ:* Việc áp dụng mã coupon và tính tiền đã thành công 100% (`outcome.isApplied = true`, `discountAmount = 50.000/100.000 ₫`, `grandTotal = 550.000/300.000 ₫`). Lỗi là do thứ tự kiểm tra (assert order lifecycle) trong script v1.

### 5.2. Nhóm 2: Thất bại do Bug Nghiệp vụ Thật của EShop SUT (4 ca)

| Mã TC | Phân loại | Tên ca kiểm thử | Kết quả Thực tế (Actual) | Kỳ vọng theo Đặc tả SRS (Expected) | Vị trí Bug trong SUT (`backend/server.js` hoặc `frontend-web/`) |
| --- | --- | --- | --- | --- | --- |
| `HW04-FR09-TC02` | `positive` | Áp dụng mã `SAVE10` (10%) trên đơn 500.000 ₫ | Tiết kiệm: `-4.500.000 ₫`<br>Thành tiền: `5.000.000 ₫`<br>(Số tiền giảm là số âm, đơn hàng bị đội giá) | Tiết kiệm: `50.000 ₫`<br>Thành tiền: `450.000 ₫` | `server.js` dòng 399: `discount_amount = Math.floor(total_amount * (1 - coupon.discount_value))` — với `discount_value = 10`, nhân với `(1 - 10) = -9` thay vì `* discount_value / 100`. |
| `HW04-FR09-TC05` | `edge` (BVA) | Áp dụng `BIGBUY` tại đúng biên đơn tối thiểu `total = 500.000 ₫` | Bị từ chối (HTTP 400): `"Đơn hàng chưa đủ giá trị tối thiểu 500.000 ₫ để áp dụng mã này"` | Phải được chấp nhận (HTTP 200), giảm 50.000 ₫, thành tiền 450.000 ₫. | `server.js` dòng 379: Dùng toán tử so sánh lớn hơn nghiêm ngặt `if (total_amount > coupon.min_order_amount)` thay vì `>=`. |
| `HW04-FR09-TC06` | `edge` (BVA) | Áp dụng `VIP100` tại đúng biên đơn tối thiểu `total = 300.000 ₫` | Bị từ chối (HTTP 400): `"Đơn hàng chưa đủ giá trị tối thiểu 300.000 ₫ để áp dụng mã này"` | Phải được chấp nhận (HTTP 200), giảm 100.000 ₫, thành tiền 200.000 ₫. | `server.js` dòng 379: Lỗi toán tử `>` thay vì `>=` làm sai điều kiện biên ON-boundary. |
| `HW04-FR09-TC13` | `negative` | Áp dụng mã khi chưa đăng nhập trên trang Checkout | UI áp dụng thành công (HTTP 200 OK), hiển thị giảm 50.000 ₫. | Hệ thống phải chặn hoặc trả về HTTP 401 Unauthorized theo SRS FR-08 & FR-09 C4. | Tuyến đường `/checkout` trong `frontend-web/src/App.jsx` không có Auth Guard; đồng thời API `POST /api/apply-coupon` trong `server.js` dòng 363 không có middleware `authenticateToken`, cho phép `user_id = null`. |

---

## 6. Điểm yếu của Script v1 Cần Human Review & Cải tiến ở Bước Tiếp theo

1. **Sai lệch vòng đời Assert khi có thanh toán (`TC01, TC03, TC04`):**
   - Cần tách bạch rõ 2 bước:
     - Bước 1: Áp dụng mã coupon -> Assert đầy đủ thông tin giảm giá trên biểu mẫu Checkout (`couponSuccessText`, `discountAmount`, `grandTotal`).
     - Bước 2: Nhấn "Xác Nhận Thanh Toán" (nếu `completeCheckout = true`) -> Assert màn hình `Thanh toán thành công!` và kiểm tra Database (`orders`, `coupon_usage`).
2. **Hard assertion gây dừng sớm và timeout 10s khi gặp Bug SUT (`TC02, TC05, TC06, TC13`):**
   - Cần nâng cấp sang `expect.soft(...)` có kèm thông điệp ngữ cảnh rõ ràng, cấu trúc thành 3 `test.step` (Arrange, Act, Assert) và đính kèm `fr09-execution-evidence.json` giống như FR-04.
   - Thêm timeout ngắn `{ timeout: 1_500 }` cho các locator kiểm tra trạng thái lỗi/thành công để tránh lãng phí thời gian chờ đợi.
3. **Phản ánh trung thực tính chân thực của giỏ hàng (Cart Items vs Direct Spinbutton):**
   - Hiện tại script v1 điền trực tiếp ô input `editableTotalSpinbutton` trên trang `/checkout`. Mặc dù SUT hỗ trợ trường này và gửi đúng `total_amount` lên API, nhưng danh sách sản phẩm tóm tắt bị trống `ul` rỗng. Ở bước tinh chỉnh, có thể cân nhắc thêm sản phẩm qua API/UI để giỏ hàng thể hiện trực quan hơn nếu cần.
