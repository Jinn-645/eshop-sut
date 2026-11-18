# BUG-04 · Coupon bị từ chối khi tổng đơn bằng đúng mức tối thiểu

**Feature** FR09  
**TC phát hiện** HW04-FR09-TC05, HW04-FR09-TC06  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Trung bình

### Các bước tái hiện

1. Đăng nhập bằng tài khoản còn lượt dùng, mã còn hiệu lực.
2. Áp dụng BIGBUY cho đơn 500.000 ₫. Lặp lại với VIP100 cho đơn 300.000 ₫.

**Kỳ vọng.** Chấp nhận cả hai đơn tại biên. Tổng sau giảm lần lượt là 450.000 ₫ và 200.000 ₫.

**Thực tế.** Cả hai lần API trả 400 và UI báo đơn chưa đủ giá trị tối thiểu. Tổng đơn giữ nguyên.

![HW04-FR09-TC05 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-04-minimum-TC05-chromium.png)

- [HW04-FR09-TC05 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-04-minimum-TC05-chromium.png)
- [HW04-FR09-TC06 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-04-minimum-TC06-chromium.png)
- [HW04-FR09-TC05 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-04-minimum-TC05-firefox.png)
- [HW04-FR09-TC06 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-04-minimum-TC06-firefox.png)
- [HW04-FR09-TC05 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-04-minimum-TC05-webkit.png)
- [HW04-FR09-TC06 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-04-minimum-TC06-webkit.png)
