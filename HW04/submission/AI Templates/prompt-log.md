# Nhật ký prompt HW04

Lục Hoàng Tuấn · 23120393

[AI Audit đầy đủ](../../docs/ai-audit.md) · [Nhật ký gốc và đầu ra](../../evidence/ai-interactions/)

## AI Interaction Log #00 — Khởi tạo phiên làm việc & Khảo sát trạng thái HW04

**Công cụ** Google Antigravity IDE (Gemini)  
**Thời gian** `2026-11-18T01:10:30+07:00`

Prompt nguyên văn theo nhật ký.

```text
Làm bài tập HW04 - Web UI Automation Testing trong thư mục `HW04/` của repo `D:\HCM Ú\Năm 4\Testing\23120393_HW04_AI_Automation`.

Trước khi làm bất kỳ việc gì, hãy đọc `HW04/README.md`, `setup_guide.md`, `api_specification.md` và tuân thủ tuyệt đối 7 quy tắc sau trong suốt phiên làm việc:
1. KHÔNG ĐƯỢC sửa bất kỳ dòng code nào của SUT (`backend/`, `frontend-web/`, `frontend-admin/`, `frontend-mobile/`). Chỉ làm việc bên trong `HW04/` (trừ việc chạy `npm install`, `node database.js`, `node server.js`, `npm run dev` để bật SUT).
2. Phạm vi 3 Web Features (lấy từ HW02 của tôi):
   - Pool A: FR-04 (Personal profile management - Web User)
   - Pool B: FR-09 (Discount coupons - Shopping Cart / Checkout)
   - Pool C: FR-15 (Product management CRUD - Web Admin)
3. Mọi dữ liệu test (>= 12 test cases/feature) PHẢI nằm trong file riêng `HW04/data/*.json` (tuyệt đối cấm hardcode mảng test case inline trong `.spec.ts`).
4. Scripts phải áp dụng tối thiểu 3 assertion patterns khác nhau, ưu tiên resilient locators (`getByRole`, `getByLabel`, `getByPlaceholder`, `getByTestId`), cấm dùng `waitForTimeout` cố định trừ khi bất khả kháng.
5. Không tự ý gộp nhiều bước. Chỉ thực hiện đúng bước tôi yêu cầu ở mỗi prompt rồi dừng lại báo cáo để tôi thực hiện Human Review.
6. Ở MỖI lượt tương tác (kể cả lượt này), hãy tự động tạo/cập nhật file log trong `HW04/evidence/ai-interactions/` ghi lại: Tên model/tool của bạn, ISO timestamp hiện tại, nguyên văn Prompt của tôi, và tóm tắt chi tiết Output/thay đổi của bạn để phục vụ AI Audit Report.
7. Không tự ý chạy `git commit` trừ khi tôi chỉ định rõ trong từng bước, nhằm đảm bảo lịch sử >= 8 commits thay đổi file `.spec.ts` rõ ràng, trung thực.

Hãy xác nhận bạn đã đọc hiểu các file trên, ghi log tương tác #00, và tóm tắt ngắn gọn trạng thái hiện tại của `HW04/`. Chưa cài đặt hay viết code ở bước này.
```

[Tệp gốc và đầu ra](../../evidence/ai-interactions/interaction-00.md)

## AI Interaction Log #01 — Khởi tạo môi trường SUT & Cấu hình Playwright Multi-Browser

**Công cụ** Google Antigravity IDE (Gemini)  
**Thời gian** `2026-11-18T01:26:50+07:00`

Prompt nguyên văn theo nhật ký.

```text
Tiếp theo hãy khởi tạo môi trường SUT & Cấu hình Playwright Multi-Browser:
1. Kiểm tra và cài đặt dependencies (nếu thiếu) cho `backend`, `frontend-web`, `frontend-admin`. Khởi tạo database mẫu (`node database.js` trong `backend`) và kiểm tra các tài khoản user/admin mặc định cùng mã giảm giá/sản phẩm seed sẵn trong `backend/database.js`. Ghi chi tiết cổng chạy, phiên bản Node/OS và tài khoản seed vào `HW04/docs/environment.md`.
2. Trong thư mục `HW04/`, cài đặt `@playwright/test` (và TypeScript types cần thiết), tải đủ 3 trình duyệt: `chromium`, `firefox`, `webkit`.
3. Cấu hình `HW04/playwright.config.ts` và `HW04/package.json` sao cho:
   - Định nghĩa đủ 3 browser projects: `chromium`, `firefox`, `webkit`.
   - Cấu hình Playwright HTML Reporter (hoặc Allure) sao cho mỗi lần xuất HTML Report ĐỀU HIỂN THỊ RÕ RÀNG trên giao diện trang HTML dòng chữ `"Run by: 23120393"` kèm `ISO 8601 timestamp` của lần chạy (ví dụ thông qua cấu hình `title` của HTML reporter hoặc script hậu xử lý chèn banner/header vào `index.html` của report mà không làm hỏng dữ liệu report).
   - Bật `screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'`, `video: 'retain-on-failure'`.
   - Đọc cấu hình URL từ biến môi trường (có giá trị mặc định khớp với port của `frontend-web`, `frontend-admin`, `backend`) và cập nhật `HW04/.env.example`.
Hãy kiểm tra đảm bảo 3 server SUT chạy lên phản hồi HTTP 200 ổn định, ghi log tương tác AI #01, và báo cáo lại cấu hình `playwright.config.ts` cùng danh sách tài khoản/dữ liệu seed tìm được để tôi review. Chưa viết test script ở bước này.
```

[Tệp gốc và đầu ra](../../evidence/ai-interactions/interaction-01.md)

## AI Interaction Log #02 — Thiết kế Data-Driven Test Cases (`HW04/data/*.json`) & Ánh xạ HW02 → HW04

**Công cụ** Google Antigravity IDE (Gemini)  
**Thời gian** `2026-11-18T08:42:30+07:00`

Prompt nguyên văn theo nhật ký.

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

[Tệp gốc và đầu ra](../../evidence/ai-interactions/interaction-02.md)

## AI Interaction Log #03 — Triển khai Fixtures, Data Preparation Helpers, Page Objects (POM) & Commit Hạ tầng

**Công cụ** Google Antigravity IDE (Gemini)  
**Thời gian** `2026-11-18T09:44:10+07:00`

Prompt nguyên văn theo nhật ký.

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

[Tệp gốc và đầu ra](../../evidence/ai-interactions/interaction-03.md)

## AI Interaction Log #04 — Sinh bản nháp v1 `fr04-profile.spec.ts`, Commit #1 & Chạy kiểm chứng trên Chromium

**Công cụ** Google Antigravity IDE (Gemini)  
**Thời gian** `2026-11-18T09:56:45+07:00`

Prompt nguyên văn theo nhật ký.

```text
 Sinh script Data-Driven bản nháp v1 cho Feature FR-04 Quản lý hồ sơ cá nhân:

1. Dựa trên `HW04/data/fr04-profile.json`, `HW04/pages/profile.page.ts` và `HW04/fixtures/test-fixtures.ts`, hãy viết test suite data-driven trong `HW04/tests/fr04-profile.spec.ts` cho toàn bộ >= 12 test cases theo cấu trúc 3 A's (Arrange - Act - Assert).
2. Commit ngay bản nháp AI v1 của file test này (Commit `.spec.ts` thứ 1):
   `git add HW04/tests/fr04-profile.spec.ts`
   `git commit -m "test(fr04): generate initial data-driven profile test script"`
3. Chạy thử `npx playwright test tests/fr04-profile.spec.ts --project=chromium` trên SUT đang chạy.
4. Báo cáo trung thực từng ca Pass / Fail và phân loại rõ cho tôi review:
   - Ca nào Fail do lỗi/hạn chế trong script bản nháp AI vừa viết (sai selector, timing, rò rỉ state user, hoặc assertion chưa chặt)?
   - Ca nào Fail nghi ngờ do Bug thật của EShop SUT?
   - Những điểm yếu nào trong `fr04-profile.spec.ts` cần tôi review và yêu cầu cải tiến ở bước tiếp theo?
Ghi log tương tác AI #04.
```

[Tệp gốc và đầu ra](../../evidence/ai-interactions/interaction-04.md)

## AI Interaction Log #05 — Human Review & Tinh chỉnh `fr04-profile.spec.ts`, Commit #2 & #3 trên Multi-Browser

**Công cụ** Google Antigravity IDE (Gemini)  
**Thời gian** `2026-11-18T10:15:00+07:00`

Prompt nguyên văn theo nhật ký.

```text
Human Review & Tinh chỉnh `fr04-profile.spec.ts` trên cả 3 trình duyệt:

Tôi đã trực tiếp review code `HW04/tests/fr04-profile.spec.ts`, `HW04/data/fr04-profile.json` và đối chiếu với `Profile.jsx` / `App.jsx`. Ngoài các điểm bạn nêu, tôi phát hiện thêm các lỗi thiết kế của bản nháp v1 mà bạn đã bỏ sót. Hãy thực hiện chính xác theo 2 chặng commit sau:

Sửa lỗ hổng bao phủ validation, dead-code và chuẩn hóa schema JSON -> Commit `.spec.ts` thứ 2:
1. Khắc phục thiên kiến chỉ test SĐT & dead-code `outcome.nameValidationMessage`:
   - Trong `ProfilePage`, bạn có thu thập `nameValidationMessage`, nhưng trong `fr04-profile.json` không có ca nào kiểm thử trường `Họ Tên` không hợp lệ và `fr04-profile.spec.ts` hoàn toàn không assert `nameValidationMessage`.
   - Hãy bổ sung thêm 2 test cases vào `HW04/data/fr04-profile.json` (nâng tổng số lên 15 TC, đồng thời cập nhật `HW04/docs/test-case-mapping.md`):
     + `HW04-FR04-TC14` (`edge` / HTML5 required): `name = ""` (bỏ trống Họ Tên), `phone = "0912345667"` -> kiểm chứng trình duyệt chặn submit qua HTML5 constraint validation (`validity.valueMissing === true` và `outcome.nameValidationMessage.trim().length > 0` — lưu ý KHÔNG khớp cứng chuỗi tiếng Anh để tương thích cả Chromium, Firefox và WebKit), `apiStatus === null`, DB giữ nguyên baseline.
     + `HW04-FR04-TC15` (`negative`): `name = "   "` (Họ Tên chỉ chứa khoảng trắng), `phone = "1912345678"` (hoặc SĐT baseline hợp lệ). Kiểm chứng UI/Backend có chặn chuỗi họ tên toàn khoảng trắng hay không (theo dõi xem bug UI cho phép lưu tên rỗng vào SQLite).
2. Chuẩn hóa Schema JSON và loại bỏ bất nhất dữ liệu tĩnh:
   - Trong `fr04-profile.json`, thay thế chuỗi tĩnh `"test@eshop.com"` bằng placeholder token tường minh `"{{SCOPED_USER_EMAIL}}"` ở tất cả các trường baselineProfile, input, expectedUiResult, expectedPersistence.
   - Trong `fr04-profile.spec.ts`, viết helper giải quyết token này thành email động của `scopedUser` trước khi assert.
3. Siết chặt assertion phủ định để tránh False Positive:
   - Thay thế hoàn toàn các dòng `expect(outcome.dialogMessage).not.toBe(...)` bằng assertion khẳng định: bắt buộc `outcome.dialogMessage` khác `null` và khớp với `expectedDialogPattern` trong JSON (`/Số điện thoại không hợp lệ/i` hoặc pattern tương ứng).
   - Commit thứ 2:
     `git add HW04/tests/fr04-profile.spec.ts HW04/data/fr04-profile.json HW04/docs/test-case-mapping.md`
     `git commit -m "fix(fr04): add missing name validation cases and tighten negative dialog assertions"`

Hoàn thiện toàn bộ bộ test FR-04 chạy độc lập trên cả 3 trình duyệt -> Commit `.spec.ts` thứ 3:
1. Chuyển sang cơ chế soft assertions (`expect.soft`) có đính kèm bằng chứng chi tiết:
   - Bọc toàn bộ các bước kiểm tra (UI dialog, API status, Form sau reload, DB qua API) bằng `expect.soft` để khi UI dialog fail do bug SUT, test vẫn tiếp tục chạy đến bước reload và kiểm tra DB, từ đó ghi nhận đầy đủ bằng chứng dữ liệu bẩn đã ghi xuống DB hay chưa.
   - Thêm `test.step(...)` cho 3 giai đoạn Arrange - Act - Assert.
   - Sử dụng `testInfo.attach('fr04-execution-evidence.json', ...)` để lưu snapshot `{ tcId, browser, input, outcome, reloadedForm, persistedApiProfile }`.
   - Đảm bảo Playwright screenshot khi fail ghi lại đúng màn hình sau khi reload hiển thị dữ liệu lỗi thực tế.
2. Kiểm tra và xác nhận test suite chạy mượt mà độc lập trên cả 3 trình duyệt:
   `npx playwright test tests/fr04-profile.spec.ts --project=chromium`
   `npx playwright test tests/fr04-profile.spec.ts --project=firefox`
   `npx playwright test tests/fr04-profile.spec.ts --project=webkit`
3. Commit thứ 3:
   `git add HW04/tests/fr04-profile.spec.ts HW04/docs/ai-review.md`
   `git commit -m "refactor(fr04): use soft assertions with post-reload evidence across 3 browsers"`
4. Báo cáo bảng tổng hợp Human Review và kết quả test ma trận 3 trình duyệt.
```

[Tệp gốc và đầu ra](../../evidence/ai-interactions/interaction-05.md)

## AI Interaction Log #06 — Sinh bản nháp v1 `fr09-coupon.spec.ts`, Commit #4 & Chạy kiểm chứng trên Chromium

**Công cụ** Google Antigravity IDE (Gemini)  
**Thời gian** `2026-11-18T10:40:00+07:00`

Prompt nguyên văn theo nhật ký.

```text
Sinh script Data-Driven bản nháp v1 cho Feature B (FR-09 Mã giảm giá):

1. Dựa trên `HW04/data/fr09-coupon.json` và `HW04/pages/checkout.page.ts`, hãy viết test suite data-driven trong `HW04/tests/fr09-coupon.spec.ts` cho toàn bộ >= 12 test cases kiểm thử mã giảm giá (mã phần trăm, giảm tiền cố định, đơn tối thiểu BVA, mã hết hạn, hết lượt dùng, mã không tồn tại/khoảng trắng...).
2. Commit bản nháp v1 này (Commit `.spec.ts` thứ 4):
   `git add HW04/tests/fr09-coupon.spec.ts`
   `git commit -m "test(fr09): add initial data-driven discount coupon automation script"`
3. Chạy thử trên `chromium` và báo cáo chi tiết các ca Pass / Fail, tách bạch rõ lỗi của script v1 (ví dụ: giỏ hàng chưa đúng tổng tiền precondition, mã giới hạn lượt dùng bị cạn sau lần chạy đầu, cách parse chuỗi tiền tệ VNĐ...) với các Bug nghiệp vụ thật của EShop SUT để tôi review.
Ghi log tương tác AI #06.
```

[Tệp gốc và đầu ra](../../evidence/ai-interactions/interaction-06.md)

## AI Interaction Log #07 — Human Review & Tinh chỉnh `fr09-coupon.spec.ts`, Commit #5 & #6 trên Multi-Browser

**Công cụ** Google Antigravity IDE (Gemini)  
**Thời gian** `2026-11-18T10:48:00+07:00`

Prompt nguyên văn theo nhật ký.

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

[Tệp gốc và đầu ra](../../evidence/ai-interactions/interaction-07.md)

## AI Interaction Log #08 — Sinh bản nháp v1 `fr15-products.spec.ts`, Commit #7 & Chạy kiểm chứng trên Chromium

**Công cụ** Google Antigravity IDE (Gemini)  
**Thời gian** `2026-11-18T10:57:00+07:00`

Prompt nguyên văn theo nhật ký.

```text
Sinh script Data-Driven bản nháp v1 cho Feature FR-15 Quản lý sản phẩm CRUD - Web Admin:

1. Dựa trên `HW04/data/fr15-products.json` và `HW04/pages/admin-products.page.ts`, hãy viết test suite data-driven trong `HW04/tests/fr15-products.spec.ts` bao phủ đầy đủ >= 12 test cases CRUD sản phẩm trên Web Admin (tạo mới hợp lệ, đọc/tìm kiếm, cập nhật thông tin/giá/tồn kho, xóa sản phẩm, và các ca biên/âm tính như giá <= 0, tồn kho âm, tên rỗng/quá dài, thiếu danh mục...).
2. Commit bản nháp v1 (Commit `.spec.ts` thứ 7):
   `git add HW04/tests/fr15-products.spec.ts`
   `git commit -m "test(fr15): create initial data-driven admin product CRUD test suite"`
3. Chạy thử trên `chromium` và báo cáo kết quả chạy thử, chỉ rõ các vấn đề của script v1 (ví dụ: xử lý `window.confirm` khi xóa, phân trang/tìm kiếm sản phẩm vừa tạo trong bảng, đụng độ tên sản phẩm khi chạy song song...) tách biệt với các lỗi validation thật của Web Admin EShop để tôi review.
Ghi log tương tác AI #08.
```

[Tệp gốc và đầu ra](../../evidence/ai-interactions/interaction-08.md)

## AI Interaction Log #09 — Human Review & Tinh chỉnh `fr15-products.spec.ts` trên cả 3 trình duyệt

**Công cụ** Google Antigravity IDE (Gemini)  
**Thời gian** `2026-11-18T11:15:00+07:00`

Prompt nguyên văn theo nhật ký.

```text
Tinh chỉnh FR-15 v1 tại HW04/tests/fr15-products.spec.ts. Giữ 14 test ID
và expected result nghiệp vụ từ mapping. Giữ nguyên code SUT.

1. Bỏ fallback HTTP 200 khi không có response. Với các ca invalid,
   kiểm tra dữ liệu bị từ chối và không được lưu sau reload. Chỉ assert
   đúng 400 nếu tìm thấy yêu cầu cụ thể trong đặc tả API. Ghi căn cứ.
2. Với TC04, thu trạng thái A/B trên UI trước và sau reload. Dùng API đọc
   theo ID nếu cần để xác định đúng bản ghi B. Giữ failure nếu UI đổi sai.
3. Dùng expect.soft cho các assertion độc lập cần thu tiếp bằng chứng.
   Giữ hard assertion cho setup bắt buộc. Lưu screenshot và snapshot
   thực tế cho ca fail trước khi cleanup.
4. Cô lập fixture giữa ca và browser. Giữ đúng biên tên 1, 255, 256 ký tự.
   Xác minh độ dài thực tế được nhập. Cleanup theo ID do test tạo.
   Dùng database test riêng và không làm bẩn dữ liệu gốc.
```

[Tệp gốc và đầu ra](../../evidence/ai-interactions/interaction-09.md)

## Tương tác AI #10 — Thực thi và rà soát ma trận EShop

**Công cụ** Codex  
**Thời gian** 2026-11-18T11:45:57+07:00

Tóm tắt yêu cầu theo nhật ký.

hoàn thiện run-matrix.ps1, chạy 3 feature × 3 browser, xác minh banner và timestamp trên từng HTML, xuất thống kê thật, sao chép ảnh fail, viết báo cáo và soạn GitHub Issues.

[Tệp gốc và đầu ra](../../evidence/ai-interactions/interaction-10.md)

## AI #11 — Đóng gói workflow Playwright thành Agent Skill

**Công cụ** Codex  
**Thời gian** 2026-11-18T11:50:20+07:00

Tóm tắt yêu cầu theo nhật ký.

xây dựng Agent Skill tái sử dụng quy trình data-driven multi-browser cho feature EShop mới, gồm bốn pha, schema dữ liệu ngoài, Page Object, checklist Human Review và nhật ký #11.

[Tệp gốc và đầu ra](../../evidence/ai-interactions/interaction-11.md)
