# BUG-06 · Sửa tên một sản phẩm khiến các dòng khác hiển thị sai tên

**Feature** FR15  
**TC phát hiện** HW04-FR15-TC04  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Trung bình

### Các bước tái hiện

1. Đăng nhập Web Admin, chuẩn bị P15 Product A và P15 Product B.
2. Sửa tên A thành P15 Product A edited. Quan sát bảng ngay sau khi lưu, sau đó tải lại.

**Kỳ vọng.** Chỉ A đổi tên. B giữ nguyên tên ở cả hai thời điểm.

**Thực tế.** PUT trả 200. Bảng không còn dòng tên P15 Product B trước reload. Sau reload tên B trở lại đúng, bản ghi B trong SQLite vẫn giữ nguyên. Ảnh cuối ca được chụp sau reload, assertion trước reload nằm trong HTML report.

![HW04-FR15-TC04 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-06-rename-TC04-chromium.png)

- [HW04-FR15-TC04 · chromium](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-06-rename-TC04-chromium.png)
- [HW04-FR15-TC04 · firefox](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-06-rename-TC04-firefox.png)
- [HW04-FR15-TC04 · webkit](https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/BUG-06-rename-TC04-webkit.png)
