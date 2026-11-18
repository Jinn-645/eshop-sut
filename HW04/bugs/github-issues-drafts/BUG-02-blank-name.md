# BUG-02 · Lưu được họ tên chỉ chứa khoảng trắng

**Feature** FR04  
**TC phát hiện** HW04-FR04-TC15  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Trung bình

### Các bước tái hiện

1. Đăng nhập Web và mở Hồ sơ.
2. Nhập ba khoảng trắng vào Họ tên, đặt SĐT 1912345678 như fixture TC15, bấm Cập nhật rồi tải lại.

**Kỳ vọng.** Yêu cầu nhập họ tên có nội dung và giữ lại tên cũ.

**Thực tế.** UI báo “Cập nhật thành công!”, API trả 200 và trả lại tên gồm ba khoảng trắng sau reload. SĐT trong fixture đi qua điều kiện sai của BUG-01.

![HW04-FR04-TC15 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-02-blank-name-TC15-chromium.png)

- [HW04-FR04-TC15 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-02-blank-name-TC15-chromium.png)
- [HW04-FR04-TC15 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-02-blank-name-TC15-firefox.png)
- [HW04-FR04-TC15 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-02-blank-name-TC15-webkit.png)
