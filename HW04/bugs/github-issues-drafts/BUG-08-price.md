# BUG-08 · Web Admin chấp nhận giá bằng 0, âm hoặc bỏ trống

**Feature** FR15  
**TC phát hiện** HW04-FR15-TC10, HW04-FR15-TC11, HW04-FR15-TC13, HW04-FR15-TC14  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Cao

### Các bước tái hiện

1. Đăng nhập Web Admin và mở mục quản lý sản phẩm.
2. Thêm sản phẩm có tên hợp lệ, lần lượt dùng giá 0, −1 và để trống. Với sản phẩm A có giá 100.000 ₫, sửa giá thành 0 rồi lưu.

**Kỳ vọng.** Giá là trường bắt buộc và phải lớn hơn 0. Các lần thêm bị từ chối, sản phẩm A giữ giá cũ.

**Thực tế.** Ba lần thêm đều trả 200 và tạo ID. Khi sửa A thành giá 0, API cũng trả 200 và UI báo cập nhật thành công.

![HW04-FR15-TC10 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-08-price-TC10-chromium.png)

- [HW04-FR15-TC10 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-08-price-TC10-chromium.png)
- [HW04-FR15-TC11 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-08-price-TC11-chromium.png)
- [HW04-FR15-TC13 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-08-price-TC13-chromium.png)
- [HW04-FR15-TC14 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-08-price-TC14-chromium.png)
- [HW04-FR15-TC10 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-08-price-TC10-firefox.png)
- [HW04-FR15-TC11 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-08-price-TC11-firefox.png)
- [HW04-FR15-TC13 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-08-price-TC13-firefox.png)
- [HW04-FR15-TC14 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-08-price-TC14-firefox.png)
- [HW04-FR15-TC10 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-08-price-TC10-webkit.png)
- [HW04-FR15-TC11 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-08-price-TC11-webkit.png)
- [HW04-FR15-TC13 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-08-price-TC13-webkit.png)
- [HW04-FR15-TC14 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-08-price-TC14-webkit.png)
