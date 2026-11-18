# AI Interaction Log #00 — Khởi tạo phiên làm việc & Khảo sát trạng thái HW04

## 1. Metadata
- **Interaction ID:** `AI-000` (`#00`)
- **Tool / Model:** Google Antigravity IDE (Gemini)
- **ISO Timestamp:** `2026-11-18T01:10:30+07:00`
- **Phase / Step:** Bước 0 — Đọc tài liệu nền tảng, tiếp nhận 7 quy tắc bắt buộc và khảo sát trạng thái `HW04/`

---

## 2. Nguyên văn Prompt của User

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

---

## 3. Tóm tắt chi tiết Output & Thay đổi của AI

### Các file đã đọc (Read-only):
1. `HW04/README.md` — Nắm cấu trúc thư mục bài nộp `HW04/`, phạm vi 3 features (`FR-04`, `FR-09`, `FR-15`), quy định test summary trung thực và rubric tự đánh giá.
2. `setup_guide.md` — Nắm quy trình khởi chạy SUT:
   - Backend API: `backend/` (`http://localhost:3000`, seed bằng `node database.js`, chạy bằng `node server.js`).
   - Frontend Web (User): `frontend-web/` (`http://localhost:5173`, `npm run dev`).
   - Frontend Admin: `frontend-admin/` (`http://localhost:5174`, `npm run dev`, tài khoản mặc định `admin@eshop.com` / `admin123`).
3. `api_specification.md` — Nắm các API liên quan trực tiếp đến 3 features trong phạm vi:
   - Auth & Profile (`FR-04`): `POST /api/register`, `POST /api/login`, `GET /api/users/me`, `PUT /api/users/me`.
   - Cart, Checkout & Coupons (`FR-09`): `GET/POST /api/cart`, `POST /api/apply-coupon`, `POST /api/checkout`, `GET /api/coupons`, `POST/DELETE /api/admin/coupons`.
   - Products & Categories (`FR-15`): `GET/POST /api/products`, `GET/PUT/DELETE /api/products/:id`, `POST /api/admin/import-products`, `GET/POST/PUT/DELETE /api/categories`.
4. Kiểm tra nhanh trạng thái khung dự án: `HW04/package.json`, `HW04/playwright.config.ts`, `HW04/.env.example`, `HW04/.gitignore`, `HW04/tests/fr04-profile.spec.ts`, `HW04/data/fr04-profile.json`, `HW04/docs/ai-audit.md`, `HW04/evidence/ai-interactions/README.md`, và `git status` / `git log`.

### Khảo sát trạng thái hiện tại của `HW04/`:
- Toàn bộ thư mục `HW04/` hiện đang ở trạng thái **untracked (`?? HW04/`)** trong Git và chỉ mới có **scaffold (khung thư mục & file placeholder)**:
  - **Cấu hình & Dependencies:** `package.json` chưa khai báo Playwright hay scripts; chưa có `node_modules/` và chưa có file `.env` (mới có `.env.example`). `playwright.config.ts` chỉ có 1 dòng comment `TODO`.
  - **Test Scripts & POM & Fixtures:** `tests/*.spec.ts` (`fr04-profile.spec.ts`, `fr09-coupon.spec.ts`, `fr15-products.spec.ts`), `pages/*.page.ts` (`login`, `profile`, `checkout`, `admin-products`), `fixtures/test-fixtures.ts`, và `scripts/*` đều chỉ chứa comment `TODO` placeholder.
  - **Test Data:** `data/fr04-profile.json`, `data/fr09-coupon.json`, `data/fr15-products.json` đều đang chứa mảng rỗng `[]`.
  - **Tài liệu, Báo cáo & Bằng chứng:** Các file trong `docs/`, `bugs/`, `reports/`, `submission/`, `agent-skill/` đều là khung mẫu rỗng chờ điền dữ liệu thực thi thật.

### Thay đổi trên hệ thống file ở lượt này:
- **Tạo mới:** `HW04/evidence/ai-interactions/interaction-00.md` (file log tương tác #00 này).
- **Không sửa đổi:** Bất kỳ file nào của SUT hay các file code/config/data khác trong `HW04/`. Không cài đặt gói, không chạy server, không chạy `git commit`.
