# AI Interaction Log #09 — Human Review & Tinh chỉnh `fr15-products.spec.ts` trên cả 3 trình duyệt

## 1. Metadata
- **Interaction ID:** `AI-009` (`#09`)
- **Tool / Model:** Google Antigravity IDE (Gemini)
- **ISO Timestamp:** `2026-11-18T11:15:00+07:00`
- **Phase / Step:** Bước 9 — Human Review và tinh chỉnh toàn diện bộ kiểm thử FR-15 Quản lý sản phẩm CRUD Web Admin, chuyển đổi soft assertions đa tầng, cô lập fixtures theo ID, bắt bug UI Mass-Update trước reload, kiểm chứng nhất quán trên cả 3 trình duyệt (Chromium, Firefox, WebKit).

---

## 2. Nguyên văn Prompt của User (Human Review Feedback)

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

---

## 3. Phân tích & Kế hoạch Khắc phục của AI

### 3.1. Các vấn đề cốt lõi cần giải quyết
1. **Loại bỏ Fallback lỏng lẻo (`apiStatus ?? 200`):**
   Trong bản nháp v1, khi không nhận được response (ví dụ input bị HTML5 validation chặn tại trình duyệt), script fallback gán `apiStatus = 200`. Điều này che giấu hành vi thật của trình duyệt và vi phạm nguyên tắc kiểm thử hộp đen. Cần tách bạch: nếu form bị chặn bởi trình duyệt (client-side validation), `submitted === false` và không có request gửi đi; nếu gửi request thành công nhưng dữ liệu vi phạm, kiểm tra mã phản hồi HTTP và quan trọng nhất là assert dữ liệu vi phạm **KHÔNG ĐƯỢC PHÉP LƯU VÀO CSDL HOẶC HIỂN THỊ SAU KHI F5**.
2. **Bắt trọn vẹn Bug UI Mass-Update tại TC04:**
   Trong `frontend-admin/src/App.jsx` dòng 110–114, khi sửa sản phẩm A, ứng dụng có bug cập nhật state toàn bộ sản phẩm:
   ```javascript
   const fakeMassUpdatedProducts = products.map((p) => ({
     ...p,
     name: productForm.name,
   }));
   setProducts(fakeMassUpdatedProducts);
   ```
   Để phơi bày lỗi này mà không bị nuốt trôi sau khi F5:
   - Thu thập trạng thái dòng A và dòng B ngay sau khi nhấn "Lưu sản phẩm" (trước khi reload). Khẳng định dòng B bị đổi sai tên trên UI (`expect.soft(rowBBeforeReload).not.toBeNull()`).
   - Sau đó reload lại trang (`F5`), kiểm tra dòng B phục hồi lại tên cũ từ CSDL SQLite.
   - Gọi trực tiếp API `getProductById(fixtureBProduct.id)` để xác minh CSDL SQLite không bị sửa bẩn.
3. **Áp dụng Soft Assertions đa tầng & Chụp Bằng chứng:**
   - Dùng hard assertion `expect(...)` cho giai đoạn Arrange (đăng nhập Admin, mở tab Quản lý sản phẩm, tạo fixture độc lập).
   - Dùng `expect.soft(...)` cho toàn bộ các khâu kiểm chứng độc lập (HTTP status, hiển thị UI bảng trước F5, hiển thị sau F5, kiểm tra CSDL SQLite).
   - Trong khối `finally`, luôn chụp screenshot và đính kèm snapshot JSON `fr15-execution-evidence.json` TRƯỚC KHI thực hiện cleanup bản ghi theo ID.
4. **Giữ nguyên độ dài biên chuẩn xác & Cleanup an toàn theo ID:**
   - Không áp dụng prefix làm biến dạng chuỗi kiểm thử biên: giữ nguyên chuỗi 1 ký tự (`a`), 255 ký tự (`P15-MAX-255-...`) và 256 ký tự (`P15-ERR-256-...`).
   - Xác minh độ dài chuỗi thực tế trong input bằng `page.inputValue()` (`actualEnteredNameLength`).
   - Ghi nhận `createdProductIds: number[]` và cleanup chính xác theo ID trong khối `finally`.
5. **Khắc phục Race Condition trên WebKit:**
   - Trên WebKit, sau khi nhận phản hồi GET products từ API, chu trình cập nhật DOM của React có độ trễ mili-giây. Bổ sung `waitFor({ state: 'attached', timeout: 5_000 })` trước khi đọc row ở các ca hợp lệ (`shouldAccept === true`), đảm bảo kiểm thử ổn định 100% trên cả 3 browser engines.

---

## 4. Bằng chứng Thực thi Đa trình duyệt (Chromium, Firefox, WebKit)

### 4.1. Kết quả chạy trên Chromium
- **Lệnh thực thi:** `npx playwright test tests/fr15-products.spec.ts --project=chromium`
- **Thời gian chạy:** 18.6s
- **Kết quả:** **8 passed, 6 failed (14 tests)**

### 4.2. Kết quả chạy trên Firefox
- **Lệnh thực thi:** `npx playwright test tests/fr15-products.spec.ts --project=firefox`
- **Thời gian chạy:** 1.0m
- **Kết quả:** **8 passed, 6 failed (14 tests)**

### 4.3. Kết quả chạy trên WebKit
- **Lệnh thực thi:** `npx playwright test tests/fr15-products.spec.ts --project=webkit`
- **Thời gian chạy:** 48.1s
- **Kết quả:** **8 passed, 6 failed (14 tests)**

---

## 5. Tổng hợp 6 Bug Nghiệp vụ SUT Phát hiện bởi Bộ Test (FR-15)

Cả 6 ca kiểm thử thất bại đều do Bug thật trong mã nguồn của EShop SUT, thể hiện tính nhất quán 100% trên cả 3 trình duyệt:

| Mã TC | Nhóm | Tên ca kiểm thử | Lỗi thực tế của SUT | Kỳ vọng nghiệp vụ SRS | Vị trí bug trong SUT |
| --- | --- | --- | --- | --- | --- |
| `HW04-FR15-TC04` | `positive` | Sửa tên SP A — kiểm tra cô lập SP B | Khi sửa A, UI lập tức đổi tên toàn bộ sản phẩm khác (B) thành tên của A | Sản phẩm B phải giữ nguyên tên độc lập trên giao diện | `frontend-admin/src/App.jsx` L110–114: `products.map(p => ({ ...p, name: productForm.name }))` |
| `HW04-FR15-TC08` | `edge` | Tên vượt biên 256 ký tự | SUT trả về HTTP 200 OK và lưu tên 256 ký tự vào SQLite | Bắt buộc từ chối (HTTP 4xx / Client validation), không lưu vào CSDL | `backend/server.js` L112: thiếu validation độ dài chuỗi tên |
| `HW04-FR15-TC10` | `edge` | Giá không dương (`price = 0`) | SUT trả về HTTP 200 OK, tạo sản phẩm giá 0 ₫ vào SQLite | Bắt buộc từ chối (giá phải nguyên dương > 0) | `backend/server.js` L112 & `frontend-admin/src/App.jsx`: thiếu kiểm tra `price > 0` |
| `HW04-FR15-TC11` | `negative` | Nhập giá âm (`price = -1`) | SUT trả về HTTP 200 OK, tạo sản phẩm giá âm vào SQLite | Bắt buộc từ chối (giá phải > 0) | `backend/server.js` L112: thiếu kiểm tra `price > 0` |
| `HW04-FR15-TC13` | `negative` | Bỏ trống trường bắt buộc Giá tiền | SUT trả về HTTP 200 OK, lưu giá rỗng/null vào SQLite | Form phải chặn submit hoặc Backend từ chối HTTP 400 | `frontend-admin/src/App.jsx` L180: input giá thiếu thuộc tính `required` |
| `HW04-FR15-TC14` | `negative` | Cập nhật Giá tiền thành 0 | SUT trả về HTTP 200 OK, cập nhật giá sản phẩm thành 0 ₫ trong SQLite | Bắt buộc từ chối cập nhật khi giá không dương | `backend/server.js` L130: `PUT /api/products/:id` thiếu validation giá |
