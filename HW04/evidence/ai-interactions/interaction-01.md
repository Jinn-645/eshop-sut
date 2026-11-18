# AI Interaction Log #01 — Khởi tạo môi trường SUT & Cấu hình Playwright Multi-Browser

## 1. Metadata
- **Interaction ID:** `AI-001` (`#01`)
- **Tool / Model:** Google Antigravity IDE (Gemini)
- **ISO Timestamp:** `2026-11-18T01:26:50+07:00`
- **Phase / Step:** Bước 1 — Cài đặt dependencies SUT, seed database, khởi chạy 3 server SUT, cài đặt Playwright 3 browsers và cấu hình `playwright.config.ts`

---

## 2. Nguyên văn Prompt của User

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

---

## 3. Tóm tắt chi tiết Output & Thay đổi của AI

### 3.1. Cài đặt SUT, Seed Database & Kiểm tra Runtime (HTTP 200)
- Kiểm tra thấy `backend/`, `frontend-web/`, `frontend-admin/` chưa có `node_modules/`. Đã chạy `npm install` thành công cho cả 3 thư mục mà không làm thay đổi bất kỳ file mã nguồn hay `package-lock.json` nào của SUT.
- Đã chạy `node database.js` trong `backend/` để khởi tạo `backend/database.sqlite`.
- Đọc (read-only) `backend/database.js` và `backend/server.js`, phát hiện chi tiết quan trọng:
  - Tài khoản Admin thực tế trong `backend/database.js` là `admin@eshop.com` / `Admin123!` (khác với `setup_guide.md` ghi `admin123`).
  - Tài khoản User thực tế là `test@eshop.com` / `Test1234!`.
  - Seed sẵn 3 categories (`Điện thoại`, `Laptop`, `Phụ kiện`), 5 products (`iPhone 15 Pro Max`, `Samsung Galaxy S24 Ultra`, `MacBook Pro M3`, `Tai nghe AirPods Pro 2`, `Bàn phím cơ Keychron Q1`), và 4 coupons (`SAVE10`, `BIGBUY`, `VIP100`, `EXPIRED`).
- Đã khởi chạy nền 3 server SUT và xác minh phản hồi HTTP 200 ổn định:
  - Backend API (`http://localhost:3000/api/products` & `POST /api/login`): `200 OK`
  - Frontend Web (`http://localhost:5173/`): `200 OK`
  - Frontend Admin (`http://localhost:5174/`): `200 OK`

### 3.2. Cài đặt Playwright & 3 Browsers trong `HW04/`
- Đã cài đặt devDependencies trong `HW04/`: `@playwright/test@^1.65.1`, `@types/node@^26.6.6`, `dotenv@^18.0.10`, `typescript@^7.0.2`.
- Đã tải thành công cả 3 trình duyệt qua `npx playwright install chromium firefox webkit`:
  - Chromium `159.0.8154.6` (`chromium-1255` + `ffmpeg-1013` + `chromium_headless_shell-1255`)
  - Firefox `159.0` (`firefox-1572`)
  - WebKit `27.2` (`webkit-2388`)

### 3.3. Các file đã tạo mới / cập nhật trong `HW04/`
1. **Cập nhật `HW04/.env.example` & tạo `HW04/.env`** (đã được `.gitignore` loại trừ): Khai báo `STUDENT_ID=23120393`, `WEB_BASE_URL=http://localhost:5173`, `ADMIN_BASE_URL=http://localhost:5174`, `API_BASE_URL=http://localhost:3000`, thông tin tài khoản test seed và đường dẫn xuất report.
2. **Tạo mới `HW04/tsconfig.json`**: Cấu hình TypeScript 7 (`ES2022`, `moduleResolution: Bundler`, `resolveJsonModule: true`, `strict: true`), kiểm tra `npm run typecheck` đạt 0 lỗi.
3. **Tạo mới `HW04/scripts/html-banner-reporter.ts`**: Custom Playwright Reporter tự động chèn thanh banner `#hw04-audit-banner` hiển thị rõ `"Run by: 23120393"` và `ISO Timestamp` ngay đầu `<body>` của `index.html` sau khi HTML reporter hoàn tất, hoàn toàn không chạm vào `<div id="root">` hay `<script id="playwrightReportBase64">`.
4. **Cập nhật `HW04/playwright.config.ts`**:
   - Nạp biến môi trường từ `.env` với fallback mặc định khớp các cổng `5173`, `5174`, `3000`.
   - Cấu hình kết hợp cả hai cơ chế hiển thị `"Run by: 23120393"` + `ISO 8601 timestamp`: (a) thuộc tính `title` chính thức của Playwright HTML Reporter và (b) `html-banner-reporter.ts` chèn header cố định trên giao diện HTML.
   - Bật đầy đủ `screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'`, `video: 'retain-on-failure'`.
   - Khai báo đủ 3 browser projects: `chromium` (`Desktop Chrome`), `firefox` (`Desktop Firefox`), `webkit` (`Desktop Safari`).
5. **Cập nhật `HW04/package.json`**: Bổ sung các scripts chạy theo browser, theo feature, kiểm tra kiểu (`typecheck`), xem report và seed lại DB.
6. **Cập nhật `HW04/docs/environment.md`**: Ghi đầy đủ thông tin OS, Node/npm/Playwright/Browser versions, commit SUT, cổng chạy runtime và toàn bộ bảng dữ liệu seed (users, categories, products, coupons).
7. **Tạo mới `HW04/evidence/ai-interactions/interaction-01.md`**: Ghi nhận nhật ký tương tác bước #01 này.

### 3.4. Tuân thủ ràng buộc
- Chưa viết bất kỳ test script nào trong `HW04/tests/*.spec.ts`.
- Không sửa bất kỳ dòng code nào của SUT; không chạy `git commit`.
