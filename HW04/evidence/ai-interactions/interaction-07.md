# AI Interaction Log #07 — Human Review & Tinh chỉnh `fr09-coupon.spec.ts`, Commit #5 & #6 trên Multi-Browser

## 1. Metadata
- **Interaction ID:** `AI-007` (`#07`)
- **Tool / Model:** Google Antigravity IDE (Gemini)
- **ISO Timestamp:** `2026-11-18T10:48:00+07:00`
- **Phase / Step:** Bước 7 — Thực hiện phản hồi Human Review cho Feature B (FR-09): tách bạch vòng đời assertion (Commit #5), nâng cấp multi-pattern soft assertions và chạy thực nghiệm trên cả 3 trình duyệt Chromium, Firefox, WebKit (Commit #6)

---

## 2. Nguyên văn Prompt của User

```text
Human Review & Tinh chỉnh `fr09-coupon.spec.ts` trên cả 3 trình duyệt:

Sửa dứt điểm lỗi vòng đời assertion & timeout -> Commit .spec.ts thứ 5:
1. Tách bạch rõ 2 pha kiểm thử trong `HW04/tests/fr09-coupon.spec.ts`:
   - Pha 1: Kiểm chứng toàn bộ kết quả áp mã giảm giá trên Checkout Form (các thông tin `outcome.isApplied`, `outcome.discountAmount`, `outcome.couponFinalAmount`, `outcome.grandTotal`, `couponSuccessText` hoặc `couponErrorText`) NGAY SAU KHI nhấn "Áp dụng", TRƯỚC KHI thực hiện hành động đặt hàng.
   - Pha 2: Nếu `tc.input.completeCheckout === true` và `outcome.isApplied === true`, mới gọi `checkoutPage.confirmCheckoutAndCapture()`, sau đó mới assert màn hình "Thanh toán thành công!", số tiền đơn hàng trong DB (`getUserOrders`) và số lượt dùng mã trong SQLite (`getCouponUsageCountFromDb`).
   - Nhờ tách 2 pha này, các ca TC01, TC03, TC04 sẽ Pass ngay lập tức, không còn bị timeout 10s do form bị unmount!
2. Rút ngắn timeout kiểm tra hiển thị lỗi/thành công sang `{ timeout: 2_000 }` để khi gặp lỗi SUT không bị chờ đợi lãng phí.
3. Stage và tạo Commit .spec.ts thứ 5:
   `git add HW04/tests/fr09-coupon.spec.ts`
   `git commit -m "fix(fr09): separate coupon form assertion from checkout submission to resolve unmount timeout"`

Nâng cấp Multi-Pattern Soft Assertions & Chạy trên 3 Browsers -> Commit .spec.ts thứ 6:
1. Chuyển đổi toàn bộ các assertion trong `fr09-coupon.spec.ts` sang `expect.soft(...)` và bọc rõ ràng trong các `await test.step(...)`:
   - `test.step('Arrange: Ensure coupons, scoped user & cart subtotal')`
   - `test.step('Act: Apply discount coupon')`
   - `test.step('Assert: UI discount calculations & coupon section state')`
   - `test.step('Assert: API response status & body')`
   - `test.step('Act & Assert: Order placement & Database persistence (if completeCheckout)')`
2. Đảm bảo ở các ca fail do bug của SUT (TC02, TC05, TC06, TC13), ca test vẫn ghi nhận đầy đủ bằng chứng sai lệch ở cả tầng UI, HTTP Status và Database thông qua `testInfo.attach('fr09-execution-evidence.json', ...)`. Giữ nguyên expected result chuẩn theo đặc tả (tuyệt đối không hạ kỳ vọng để che giấu bug).
3. Chạy kiểm chứng toàn bộ `tests/fr09-coupon.spec.ts` trên cả 3 trình duyệt:
   `npx playwright test tests/fr09-coupon.spec.ts --project=chromium --project=firefox --project=webkit`
4. Stage và tạo Commit .spec.ts thứ 6:
   `git add HW04/tests/fr09-coupon.spec.ts`
   `git commit -m "refactor(fr09): apply soft assertions and multi-pattern checks across 3 browsers"`
5. Cập nhật chi tiết bảng phân tích lỗi script v1 vs 4 bugs thật của SUT (kèm vị trí code lỗi trong server.js) vào `HW04/docs/ai-review.md`. Ghi log tương tác AI #07 và báo cáo kết quả ma trận 3 trình duyệt.
```

---

## 3. Tóm tắt chi tiết Output & Thay đổi của AI

### 3.1. Chặng 1: Commit `.spec.ts` thứ 5 (`0655921`)
- Sửa dứt điểm lỗi vòng đời assertion:
  - **Pha 1:** Kiểm chứng toàn bộ kết quả áp mã trên form ngay sau khi nhấn "Áp dụng", trước khi submit đơn hàng.
  - **Pha 2:** Chỉ khi `completeCheckout === true` và `outcome.isApplied === true` mới thực hiện đặt hàng, kiểm tra màn hình chúc mừng và Database.
  - Rút ngắn timeout hiển thị locator thành `{ timeout: 2_000 }`.
- Kết quả chạy thử trên Chromium: Thời gian chạy giảm từ 46.4s xuống còn 11.5s, 3 ca `TC01`, `TC03`, `TC04` chuyển từ FAIL (timeout) sang PASS hoàn toàn.
- **Commit hash:** `0655921`
- **Commit message:** `fix(fr09): separate coupon form assertion from checkout submission to resolve unmount timeout`

### 3.2. Chặng 2: Nâng cấp Multi-Pattern Soft Assertions (Commit `.spec.ts` thứ 6 — `5aa5217`)
- Chuyển đổi 100% assertions sang `expect.soft(...)` bọc trong 5 khối `test.step` chuẩn mực:
  1. `Arrange: Ensure coupons, scoped user & cart subtotal`
  2. `Act: Apply discount coupon`
  3. `Assert: UI discount calculations & coupon section state`
  4. `Assert: API response status & body`
  5. `Act & Assert: Order placement & Database persistence (if completeCheckout)`
- Đính kèm bằng chứng chi tiết `fr09-execution-evidence.json` qua `testInfo.attach()` chứa đầy đủ snapshot `{ tcId, browser, input, outcome, checkoutOutcome, persistedUsageCount }`.
- **Commit hash:** `5aa5217`
- **Commit message:** `refactor(fr09): apply soft assertions and multi-pattern checks across 3 browsers`

### 3.3. Kết quả Thực nghiệm Đa trình duyệt (Multi-Browser Matrix)
Lệnh chạy: `npx playwright test tests/fr09-coupon.spec.ts --project=chromium --project=firefox --project=webkit`
- **Tổng số tests:** `39 tests` (13 tests × 3 browsers: Chromium, Firefox, WebKit)
- **Thời gian chạy:** `2.1 phút` (1 worker)
- **Kết quả tổng thể:** **27 Passed / 12 Failed**
  - **Chromium:** 9 Passed / 4 Failed
  - **Firefox:** 9 Passed / 4 Failed
  - **WebKit:** 9 Passed / 4 Failed
- **100% nhất quán:** Trên cả 3 trình duyệt, đúng 4 ca kiểm thử sau đây thất bại do Bug thật của SUT:
  1. `HW04-FR09-TC02` (Positive - Mã giảm phần trăm `SAVE10`): SUT tính sai công thức tiền giảm thành số âm (`-4.500.000 ₫` thay vì `50.000 ₫`), đẩy tổng tiền lên `5.000.000 ₫`. Lỗi tại `backend/server.js` dòng 399.
  2. `HW04-FR09-TC05` (Edge - BVA biên đơn tối thiểu `BIGBUY` `total = 500.000 ₫`): SUT dùng toán tử `>` thay vì `>=` nên từ chối áp mã tại đúng giá trị biên. Lỗi tại `backend/server.js` dòng 379.
  3. `HW04-FR09-TC06` (Edge - BVA biên đơn tối thiểu `VIP100` `total = 300.000 ₫`): Cùng lỗi toán tử so sánh `>` tại `backend/server.js` dòng 379.
  4. `HW04-FR09-TC13` (Negative - Áp mã khi chưa đăng nhập): Tuyến đường `/checkout` thiếu Auth Guard trong `frontend-web/src/App.jsx` dòng 58 và endpoint `POST /api/apply-coupon` trong `server.js` dòng 363 thiếu xác thực JWT token, cho phép khách vãng lai áp mã thành công (HTTP 200).

### 3.4. Cập nhật Tài liệu
- Đã cập nhật tài liệu Human Review [`HW04/docs/ai-review.md`](../docs/ai-review.md) bổ sung đầy đủ 2 vấn đề thiết kế script v1 và bảng phân tích 4 bugs của SUT trên FR-09.
