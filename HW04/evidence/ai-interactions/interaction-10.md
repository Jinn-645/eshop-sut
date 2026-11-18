# Tương tác AI #10 — Thực thi và rà soát ma trận EShop

- Công cụ: Codex. Thời điểm ghi nhận: 2026-11-18T11:45:57+07:00.
- Yêu cầu: hoàn thiện run-matrix.ps1, chạy 3 feature × 3 browser, xác minh banner và timestamp trên từng HTML, xuất thống kê thật, sao chép ảnh fail, viết báo cáo và soạn GitHub Issues.
- Thực thi: 9 tiến trình Playwright tuần tự, mỗi tiến trình 1 worker. Đối chiếu TC với fixture JSON, mở report bằng Chromium, kiểm tra nội dung hiển thị. Đối chiếu assertion, attachment và mã nguồn khi phân loại fail.
- Kết quả: 42 TC, 126 lượt TC, 74 pass, 52 fail, 0 skip. 9/9 HTML đạt. 48 lượt fail quy về 8 lỗi SUT. 4 lượt WebKit được kiểm tra lại riêng (1 pass, 3 fail). Báo cáo gốc vẫn giữ nguyên tất cả 52 lượt fail.
- Phạm vi lần chạy sau: runner hiện đánh dấu skipped cho FR09-TC13 (kiểm soát truy cập khách). Ma trận đã lưu thực tế có chạy ca này.
- Kết quả và thời gian từng lượt: [bảng thống kê](../../reports/README.md), [manifest](../../reports/run-manifest.json).
- Bàn giao: [báo cáo lỗi](../../bugs/bug-report.md) và [8 bản nháp issue](../../bugs/github-issues-drafts/). Link raw của bản nháp trỏ đến ảnh trên nhánh main và cần ảnh được đẩy lên đúng đường dẫn trước khi đăng.
