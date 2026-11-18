# BUG-05 · Checkout chấp nhận coupon khi thiếu phiên xác thực

**Feature** FR09  
**TC phát hiện** HW04-FR09-TC13  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Cao

### Đối chiếu bằng chứng

1. Bằng chứng từ ca kiểm soát truy cập FR09-TC13 trong ma trận.
2. Đối chiếu trạng thái phiên của fixture với kết quả đã ghi trong HTML report của TC13.

**Kỳ vọng.** Checkout yêu cầu phiên đăng nhập hợp lệ trước khi áp dụng coupon.

**Thực tế.** Cả ba trình duyệt ghi nhận phản hồi thành công và hiển thị khoản giảm 50.000 ₫. Ca này chỉ đo bước áp dụng mã.

![HW04-FR09-TC13 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-05-guest-coupon-TC13-chromium.png)

- [HW04-FR09-TC13 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-05-guest-coupon-TC13-chromium.png)
- [HW04-FR09-TC13 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-05-guest-coupon-TC13-firefox.png)
- [HW04-FR09-TC13 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-05-guest-coupon-TC13-webkit.png)
