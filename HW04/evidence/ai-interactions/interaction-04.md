# AI Interaction Log #04 — Sinh bản nháp v1 `fr04-profile.spec.ts`, Commit #1 & Chạy kiểm chứng trên Chromium

## 1. Metadata
- **Interaction ID:** `AI-004` (`#04`)
- **Tool / Model:** Google Antigravity IDE (Gemini)
- **ISO Timestamp:** `2026-11-18T09:56:45+07:00`
- **Phase / Step:** Bước 4 — Viết test script data-driven bản nháp v1 cho FR-04, tạo Commit `.spec.ts` thứ 1, chạy thực tế trên Chromium và phân tích kết quả / điểm yếu cho Human Review

---

## 2. Nguyên văn Prompt của User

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

---

## 3. Tóm tắt chi tiết Output & Thay đổi của AI

### 3.1. Triển khai & Commit `.spec.ts` thứ 1 (v1 Draft)
- Đã viết `HW04/tests/fr04-profile.spec.ts` (176 dòng) nạp động toàn bộ **13 test cases** từ `HW04/data/fr04-profile.json`, tổ chức theo 3 A's (Arrange - Act - Assert), dùng `createScopedUser` để cô lập tài khoản cho mỗi ca test và không dùng `waitForTimeout`.
- Kiểm tra `npm run typecheck` đạt 0 lỗi.
- Đã tạo Git commit `.spec.ts` thứ 1:
  - **Commit hash:** `d50af2e`
  - **Message:** `test(fr04): generate initial data-driven profile test script`

### 3.2. Kết quả chạy thực tế trên Chromium
Lệnh chạy: `npx playwright test tests/fr04-profile.spec.ts --project=chromium`
- **Tổng số ca chạy:** `13` (Thời gian: `15.9s`, 1 worker)
- **Kết quả:** **8 Passed / 5 Failed**
  - **8 ca PASS:** `HW04-FR04-TC04`, `TC05`, `TC06`, `TC07`, `TC08`, `TC09`, `TC12`, `TC13`.
  - **5 ca FAIL (đều do Bug thật của SUT, không có ca nào lỗi locator/timeout/rò rỉ state):**
    1. `HW04-FR04-TC01` (`0912345667` - 10 số bắt đầu bằng `0`): UI báo `"Số điện thoại không hợp lệ. Vui lòng nhập đúng 9-10 chữ số."` thay vì `"Cập nhật thành công!"`.
    2. `HW04-FR04-TC02` (`01234567890` - biên 11 số bắt đầu bằng `0`): UI từ chối với cùng thông báo lỗi.
    3. `HW04-FR04-TC03` (`Nguyễn Văn An`, `0909123456`, địa chỉ tiếng Việt): UI từ chối SĐT hợp lệ `0909123456`, chặn luôn việc lưu tên & địa chỉ mới.
    4. `HW04-FR04-TC10` (`1912345667` - 10 số nhưng sai tiền tố `1 != 0`): UI & Backend chấp nhận sai quy tắc, hiện `"Cập nhật thành công!"`.
    5. `HW04-FR04-TC11` (`912345678` - biên 9 chữ số + sai tiền tố `9 != 0`): UI & Backend chấp nhận sai quy tắc, hiện `"Cập nhật thành công!"`.

### 3.3. Phân tích Điểm yếu của Script v1 phục vụ Human Review
1. **Hard assertion làm dừng sớm (`Early Abort`), che khuất bằng chứng tầng API & Database trên các ca Fail (`TC01–03, TC10–11`):** Khi `expect(outcome.dialogMessage)...` fail ở dòng 125 / 148, test thoát ngay mà chưa chạy các dòng kiểm tra `outcome.apiStatus`, `reloadAuthenticated()` và `getUserProfileByApi()`. Đặc biệt ở `TC10` & `TC11`, báo cáo lỗi chưa chỉ ra được rằng dữ liệu bẩn (`1912345667`, `912345678`) đã thực sự bị ghi xuống SQLite qua `PUT /api/users/me` (`200 OK`). Cần chuyển sang `expect.soft()` có ngữ cảnh mô tả rõ ràng.
2. **Nguy cơ False Positive ở assertion phủ định lỏng lẻo (`expect(outcome.dialogMessage).not.toBe('Cập nhật thành công!')`):** Ở `TC06–09, TC12–13`, nếu server trả lỗi 500 (`"Lỗi cập nhật"`) hoặc không bật dialog (`null`), câu lệnh `.not.toBe(...)` vẫn Pass giả. Cần assert `dialogMessage` không rỗng và khớp mẫu thông báo validation (`/không hợp lệ/i`).
3. **Thiếu `test.step(...)` và đính kèm bằng chứng JSON (`testInfo.attach`) cho Native Dialog:** Do `window.alert` tự đóng trước khi Playwright chụp screenshot cuối test, cần đính kèm snapshot `{ input, dialogMessage, apiStatus, dbAfter }` vào report để có bằng chứng đầy đủ của hộp thoại alert và trạng thái DB.
4. **Chưa kiểm tra đồng bộ lời chào trên thanh Header (`Chào, <name>`) và trạng thái `disabled` của ô Email sau khi reload** ở tất cả các ca submit.
