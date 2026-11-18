# BUG-01 · Form hồ sơ đảo điều kiện kiểm tra SĐT

**Feature** FR04  
**TC phát hiện** HW04-FR04-TC01, HW04-FR04-TC02, HW04-FR04-TC03, HW04-FR04-TC10, HW04-FR04-TC11  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Cao

### Các bước tái hiện

1. Đăng nhập Web, mở Hồ sơ và giữ họ tên hợp lệ.
2. Nhập 0912345667 rồi bấm Cập nhật. Lặp lại với 1912345667 và tải lại hồ sơ.

**Kỳ vọng.** Chấp nhận số gồm 10–11 chữ số bắt đầu bằng 0. Từ chối sai tiền tố, giữ hồ sơ cũ.

**Thực tế.** Số hợp lệ bị chặn trước khi gửi PUT với thông báo yêu cầu 9–10 chữ số. Số sai tiền tố được lưu (HTTP 200) và vẫn hiển thị sau reload.

![HW04-FR04-TC01 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC01-chromium.png)

- [HW04-FR04-TC01 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC01-chromium.png)
- [HW04-FR04-TC02 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC02-chromium.png)
- [HW04-FR04-TC03 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC03-chromium.png)
- [HW04-FR04-TC10 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC10-chromium.png)
- [HW04-FR04-TC11 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC11-chromium.png)
- [HW04-FR04-TC01 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC01-firefox.png)
- [HW04-FR04-TC02 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC02-firefox.png)
- [HW04-FR04-TC03 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC03-firefox.png)
- [HW04-FR04-TC10 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC10-firefox.png)
- [HW04-FR04-TC11 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC11-firefox.png)
- [HW04-FR04-TC01 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC01-webkit.png)
- [HW04-FR04-TC02 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC02-webkit.png)
- [HW04-FR04-TC03 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC03-webkit.png)
- [HW04-FR04-TC10 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC10-webkit.png)
- [HW04-FR04-TC11 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-01-phone-TC11-webkit.png)
