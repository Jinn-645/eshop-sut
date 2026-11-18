# BUG-03 · SAVE10 làm tổng thanh toán tăng gấp 10

**Feature** FR09  
**TC phát hiện** HW04-FR09-TC02  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Cao

### Các bước tái hiện

1. Đăng nhập Web với tài khoản còn lượt sử dụng SAVE10.
2. Mở Checkout với tổng đơn 500.000 ₫, nhập SAVE10 và chọn Áp dụng.

**Kỳ vọng.** Giảm 50.000 ₫, còn 450.000 ₫.

**Thực tế.** API trả 200, discount_amount = −4.500.000 và final_amount = 5.000.000. UI hiển thị tổng thanh toán 5.000.000 ₫.

![HW04-FR09-TC02 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-03-percent-TC02-chromium.png)

- [HW04-FR09-TC02 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-03-percent-TC02-chromium.png)
- [HW04-FR09-TC02 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-03-percent-TC02-firefox.png)
- [HW04-FR09-TC02 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-03-percent-TC02-webkit.png)
