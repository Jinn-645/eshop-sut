# BUG-07 · Web Admin lưu được tên sản phẩm dài 256 ký tự

**Feature** FR15  
**TC phát hiện** HW04-FR15-TC08  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Trung bình

### Các bước tái hiện

1. Đăng nhập Web Admin và mở form thêm sản phẩm.
2. Nhập tên gồm 256 chữ A, giá 100.000 ₫, danh mục Điện thoại. Lưu và tải lại danh sách.

**Kỳ vọng.** Giới hạn tên ở 255 ký tự hoặc từ chối lưu tên vượt giới hạn.

**Thực tế.** API trả 200 và tạo ID. Dòng sản phẩm với tên 256 ký tự vẫn có mặt sau reload.

![HW04-FR15-TC08 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-07-long-name-TC08-chromium.png)

- [HW04-FR15-TC08 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-07-long-name-TC08-chromium.png)
- [HW04-FR15-TC08 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-07-long-name-TC08-firefox.png)
- [HW04-FR15-TC08 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-07-long-name-TC08-webkit.png)
