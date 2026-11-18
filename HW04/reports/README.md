# Kết quả thực thi Playwright

42 TC độc lập × 3 trình duyệt. 9 lượt chạy riêng, 126 lượt TC thực thi, 74 passed, 52 failed, 0 skipped.

Đã mở HTML bằng Chromium và kiểm tra banner hiển thị Run by: 23120393 cùng ISO timestamp trên 9/9 trang index.html.

| Feature | Browser | TC | Passed | Failed | Skipped | Giây | Report |
|---|---|---:|---:|---:|---:|---:|---|
| fr04-profile | chromium | 15 | 9 | 6 | 0 | 44.19 | [HTML](fr04-profile-chromium/index.html) |
| fr04-profile | firefox | 15 | 9 | 6 | 0 | 88.54 | [HTML](fr04-profile-firefox/index.html) |
| fr04-profile | webkit | 15 | 8 | 7 | 0 | 55.45 | [HTML](fr04-profile-webkit/index.html) |
| fr09-coupon | chromium | 13 | 9 | 4 | 0 | 21.70 | [HTML](fr09-coupon-chromium/index.html) |
| fr09-coupon | firefox | 13 | 9 | 4 | 0 | 64.64 | [HTML](fr09-coupon-firefox/index.html) |
| fr09-coupon | webkit | 13 | 7 | 6 | 0 | 31.97 | [HTML](fr09-coupon-webkit/index.html) |
| fr15-products | chromium | 14 | 8 | 6 | 0 | 15.50 | [HTML](fr15-products-chromium/index.html) |
| fr15-products | firefox | 14 | 8 | 6 | 0 | 57.63 | [HTML](fr15-products-firefox/index.html) |
| fr15-products | webkit | 14 | 7 | 7 | 0 | 38.41 | [HTML](fr15-products-webkit/index.html) |
| Tổng | chromium | 42 | 26 | 16 | 0 | 81.39 | — |
| Tổng | firefox | 42 | 26 | 16 | 0 | 210.82 | — |
| Tổng | webkit | 42 | 22 | 20 | 0 | 125.83 | — |

Thời gian lấy từ Playwright stats.duration. Manifest lưu timestamp, kết quả từng TC, đường dẫn log và ảnh theo thư mục gốc HW04. Video và trace tắt cho ma trận. Khi chạy lại, FR09-TC13 được đánh dấu skipped trong chế độ ma trận; số liệu trên phản ánh JSON thực tế của đợt đang xem.
