# AI Interaction Log #05 — Human Review & Tinh chỉnh `fr04-profile.spec.ts`, Commit #2 & #3 trên Multi-Browser

## 1. Metadata
- **Interaction ID:** `AI-005` (`#05`)
- **Tool / Model:** Google Antigravity IDE (Gemini)
- **ISO Timestamp:** `2026-11-18T10:15:00+07:00`
- **Phase / Step:** Bước 5 — Thực hiện phản hồi Human Review: bổ sung validation Họ Tên, chuẩn hóa schema JSON token, siết chặt assertion phủ định (Commit #2) và nâng cấp soft assertions với bằng chứng sau reload trên 3 trình duyệt (Commit #3)

---

## 2. Nguyên văn Prompt của User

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

---

## 3. Tóm tắt chi tiết Output & Thay đổi của AI

### 3.1. Chặng 1: Commit `.spec.ts` thứ 2 (`259708b`)
- Đã bổ sung 2 test cases mới vào `HW04/data/fr04-profile.json` (nâng tổng số lên **15 test cases**):
  - `HW04-FR04-TC14`: Kiểm thử biên HTML5 constraint validation khi `name = ""` (`validity.valueMissing === true`, `outcome.nameValidationMessage.trim().length > 0`).
  - `HW04-FR04-TC15`: Kiểm thử âm tính khi `name = "   "` (chỉ khoảng trắng), phát hiện bug SUT lưu chuỗi whitespace vào DB.
- Chuẩn hóa toàn bộ schema `HW04/data/fr04-profile.json` dùng token `{{SCOPED_USER_EMAIL}}`.
- Viết các helper `resolveEmailToken` và `resolveProfileObject` trong `fr04-profile.spec.ts`.
- Thay đổi toàn bộ assertion phủ định `not.toBe(...)` bằng regex pattern tường minh `toMatch(new RegExp(tc.expectedUiResult.expectedDialogPattern, 'i'))`.
- Cập nhật tài liệu ánh xạ `HW04/docs/test-case-mapping.md`.
- **Commit hash:** `259708b`
- **Commit message:** `fix(fr04): add missing name validation cases and tighten negative dialog assertions`

### 3.2. Chặng 2: Nâng cấp Soft Assertions & Đính kèm Bằng chứng (Commit `.spec.ts` thứ 3)
- Bọc toàn bộ các bước kiểm tra thành 3 `test.step` tường minh: `Arrange`, `Act`, `Assert`.
- Chuyển toàn bộ assertion trong bước Assert sang `expect.soft(...)` kèm thông điệp mô tả chi tiết:
  - Khẳng định Native alert / HTML5 validation message.
  - Khẳng định API status (`null` do UI chặn hoặc status code từ Backend).
  - Tải lại trang (`reloadAuthenticated()`) để kiểm chứng độ bền vững (Persistence).
  - Khẳng định lời chào trên Header (`Chào, <name>`), trạng thái khóa của trường Email (`toBeDisabled()`), giá trị trên các trường input (`name`, `phone`, `shipping_address`).
  - Khẳng định dữ liệu tầng cơ sở dữ liệu qua API `GET /api/users/me`.
- Đính kèm bằng chứng JSON chi tiết `fr04-execution-evidence.json` qua `testInfo.attach()` vào Playwright HTML Report.
- Tối ưu hóa timeout reload (`timeout: 1_500`) để tránh chờ lâu khi locator fail dưới chế độ soft assertion.
- Tạo tài liệu phân tích `HW04/docs/ai-review.md` tổng kết 4 vấn đề Human Review.

### 3.3. Kết quả thực nghiệm đa trình duyệt (Multi-Browser Matrix)
Lệnh chạy: `npx playwright test tests/fr04-profile.spec.ts` (1 worker, 3 projects)
- **Tổng số tests:** `45 tests` (15 tests × 3 browsers: Chromium, Firefox, WebKit)
- **Thời gian chạy:** `3 phút 26 giây`
- **Kết quả tổng thể:** **27 Passed / 18 Failed** (mỗi trình duyệt đạt đúng 9 Passed / 6 Failed giống hệt nhau).
- **Phân tích 6 ca FAIL trên cả 3 trình duyệt (100% là Bug thật của SUT):**
  1. `HW04-FR04-TC01` (Positive - SĐT 10 số bắt đầu bằng `0`, `0912345667`): UI regex chặn sai, hiện alert lỗi `Số điện thoại không hợp lệ`.
  2. `HW04-FR04-TC02` (Positive/Edge - SĐT biên 11 số, `01234567890`): UI regex chặn sai, hiện alert lỗi.
  3. `HW04-FR04-TC03` (Positive - Tên & Địa chỉ tiếng Việt có dấu, SĐT `0909123456`): UI regex chặn sai do SĐT bắt đầu bằng `0`, chặn cập nhật toàn bộ hồ sơ.
  4. `HW04-FR04-TC10` (Negative - SĐT 10 số sai đầu số, `1912345667`): UI regex bỏ lọt (chấp nhận số đầu `1`), gửi API 200 OK và lưu SĐT bẩn vào Database.
  5. `HW04-FR04-TC11` (Negative/Edge - SĐT 9 số sai đầu số, `912345678`): UI regex bỏ lọt (chấp nhận số đầu `9`), gửi API 200 OK và lưu SĐT bẩn vào Database.
  6. `HW04-FR04-TC15` (Negative - Họ Tên chỉ chứa khoảng trắng, `name = "   "`): UI không trim họ tên, cho phép submit thành công và lưu chuỗi whitespace vào Database.
