# Báo cáo lỗi EShop

8 lỗi từ 48 lượt TC fail. Ma trận ban đầu có 52 lượt fail. [Kết quả 9 lượt chạy](../reports/README.md).

## Bốn lượt WebKit còn lại

| TC | Bằng chứng và phân loại |
|---|---|
| FR04-TC14 | Thiếu cờ valueMissing, thông báo lỗi SĐT xuất hiện. Chạy lại riêng pass. Chưa xác nhận lỗi SUT với họ tên rỗng. |
| FR09-TC04, TC10 | Cả hai lần chạy ghi nhận tổng đơn 0 thay vì 400.000 ₫. Page object chỉ điền tổng nếu heading đã hiển thị khi gọi isVisible(). Điều kiện đầu vào chưa được xác nhận, chưa thể kết luận lỗi coupon từ hai TC này. |
| FR15-TC05 | DELETE trả 200. Locator đọc tên dòng A trong lúc dòng đang bị xóa và timeout. Chạy lại vẫn gặp lỗi đọc dòng. Chưa có bằng chứng thao tác xóa thất bại. |

[Log chẩn đoán WebKit](../evidence/runs/20261118-113423-939/webkit-diagnostics.log) (1 pass, 3 fail, ngoài ma trận).

## BUG-01 · Form hồ sơ đảo điều kiện kiểm tra SĐT

**Feature** FR04  
**TC phát hiện** HW04-FR04-TC01, HW04-FR04-TC02, HW04-FR04-TC03, HW04-FR04-TC10, HW04-FR04-TC11  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Cao

### Các bước tái hiện

1. Đăng nhập Web, mở Hồ sơ và giữ họ tên hợp lệ.
2. Nhập 0912345667 rồi bấm Cập nhật. Lặp lại với 1912345667 và tải lại hồ sơ.

**Kỳ vọng.** Chấp nhận số gồm 10–11 chữ số bắt đầu bằng 0. Từ chối sai tiền tố, giữ hồ sơ cũ.

**Thực tế.** Số hợp lệ bị chặn trước khi gửi PUT với thông báo yêu cầu 9–10 chữ số. Số sai tiền tố được lưu (HTTP 200) và vẫn hiển thị sau reload.

- [HW04-FR04-TC01 · chromium](screenshots/BUG-01-phone-TC01-chromium.png)
- [HW04-FR04-TC02 · chromium](screenshots/BUG-01-phone-TC02-chromium.png)
- [HW04-FR04-TC03 · chromium](screenshots/BUG-01-phone-TC03-chromium.png)
- [HW04-FR04-TC10 · chromium](screenshots/BUG-01-phone-TC10-chromium.png)
- [HW04-FR04-TC11 · chromium](screenshots/BUG-01-phone-TC11-chromium.png)
- [HW04-FR04-TC01 · firefox](screenshots/BUG-01-phone-TC01-firefox.png)
- [HW04-FR04-TC02 · firefox](screenshots/BUG-01-phone-TC02-firefox.png)
- [HW04-FR04-TC03 · firefox](screenshots/BUG-01-phone-TC03-firefox.png)
- [HW04-FR04-TC10 · firefox](screenshots/BUG-01-phone-TC10-firefox.png)
- [HW04-FR04-TC11 · firefox](screenshots/BUG-01-phone-TC11-firefox.png)
- [HW04-FR04-TC01 · webkit](screenshots/BUG-01-phone-TC01-webkit.png)
- [HW04-FR04-TC02 · webkit](screenshots/BUG-01-phone-TC02-webkit.png)
- [HW04-FR04-TC03 · webkit](screenshots/BUG-01-phone-TC03-webkit.png)
- [HW04-FR04-TC10 · webkit](screenshots/BUG-01-phone-TC10-webkit.png)
- [HW04-FR04-TC11 · webkit](screenshots/BUG-01-phone-TC11-webkit.png)

## BUG-02 · Lưu được họ tên chỉ chứa khoảng trắng

**Feature** FR04  
**TC phát hiện** HW04-FR04-TC15  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Trung bình

### Các bước tái hiện

1. Đăng nhập Web và mở Hồ sơ.
2. Nhập ba khoảng trắng vào Họ tên, đặt SĐT 1912345678 như fixture TC15, bấm Cập nhật rồi tải lại.

**Kỳ vọng.** Yêu cầu nhập họ tên có nội dung và giữ lại tên cũ.

**Thực tế.** UI báo “Cập nhật thành công!”, API trả 200 và trả lại tên gồm ba khoảng trắng sau reload. SĐT trong fixture đi qua điều kiện sai của BUG-01.

- [HW04-FR04-TC15 · chromium](screenshots/BUG-02-blank-name-TC15-chromium.png)
- [HW04-FR04-TC15 · firefox](screenshots/BUG-02-blank-name-TC15-firefox.png)
- [HW04-FR04-TC15 · webkit](screenshots/BUG-02-blank-name-TC15-webkit.png)

## BUG-03 · SAVE10 làm tổng thanh toán tăng gấp 10

**Feature** FR09  
**TC phát hiện** HW04-FR09-TC02  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Cao

### Các bước tái hiện

1. Đăng nhập Web với tài khoản còn lượt sử dụng SAVE10.
2. Mở Checkout với tổng đơn 500.000 ₫, nhập SAVE10 và chọn Áp dụng.

**Kỳ vọng.** Giảm 50.000 ₫, còn 450.000 ₫.

**Thực tế.** API trả 200, discount_amount = −4.500.000 và final_amount = 5.000.000. UI hiển thị tổng thanh toán 5.000.000 ₫.

- [HW04-FR09-TC02 · chromium](screenshots/BUG-03-percent-TC02-chromium.png)
- [HW04-FR09-TC02 · firefox](screenshots/BUG-03-percent-TC02-firefox.png)
- [HW04-FR09-TC02 · webkit](screenshots/BUG-03-percent-TC02-webkit.png)

## BUG-04 · Coupon bị từ chối khi tổng đơn bằng đúng mức tối thiểu

**Feature** FR09  
**TC phát hiện** HW04-FR09-TC05, HW04-FR09-TC06  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Trung bình

### Các bước tái hiện

1. Đăng nhập bằng tài khoản còn lượt dùng, mã còn hiệu lực.
2. Áp dụng BIGBUY cho đơn 500.000 ₫. Lặp lại với VIP100 cho đơn 300.000 ₫.

**Kỳ vọng.** Chấp nhận cả hai đơn tại biên. Tổng sau giảm lần lượt là 450.000 ₫ và 200.000 ₫.

**Thực tế.** Cả hai lần API trả 400 và UI báo đơn chưa đủ giá trị tối thiểu. Tổng đơn giữ nguyên.

- [HW04-FR09-TC05 · chromium](screenshots/BUG-04-minimum-TC05-chromium.png)
- [HW04-FR09-TC06 · chromium](screenshots/BUG-04-minimum-TC06-chromium.png)
- [HW04-FR09-TC05 · firefox](screenshots/BUG-04-minimum-TC05-firefox.png)
- [HW04-FR09-TC06 · firefox](screenshots/BUG-04-minimum-TC06-firefox.png)
- [HW04-FR09-TC05 · webkit](screenshots/BUG-04-minimum-TC05-webkit.png)
- [HW04-FR09-TC06 · webkit](screenshots/BUG-04-minimum-TC06-webkit.png)

## BUG-05 · Checkout chấp nhận coupon khi thiếu phiên xác thực

**Feature** FR09  
**TC phát hiện** HW04-FR09-TC13  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Cao

### Đối chiếu bằng chứng

1. Bằng chứng từ ca kiểm soát truy cập FR09-TC13 trong ma trận.
2. Đối chiếu trạng thái phiên của fixture với kết quả đã ghi trong HTML report của TC13.

**Kỳ vọng.** Checkout yêu cầu phiên đăng nhập hợp lệ trước khi áp dụng coupon.

**Thực tế.** Cả ba trình duyệt ghi nhận phản hồi thành công và hiển thị khoản giảm 50.000 ₫. Ca này chỉ đo bước áp dụng mã.

- [HW04-FR09-TC13 · chromium](screenshots/BUG-05-guest-coupon-TC13-chromium.png)
- [HW04-FR09-TC13 · firefox](screenshots/BUG-05-guest-coupon-TC13-firefox.png)
- [HW04-FR09-TC13 · webkit](screenshots/BUG-05-guest-coupon-TC13-webkit.png)

## BUG-06 · Sửa tên một sản phẩm khiến các dòng khác hiển thị sai tên

**Feature** FR15  
**TC phát hiện** HW04-FR15-TC04  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Trung bình

### Các bước tái hiện

1. Đăng nhập Web Admin, chuẩn bị P15 Product A và P15 Product B.
2. Sửa tên A thành P15 Product A edited. Quan sát bảng ngay sau khi lưu, sau đó tải lại.

**Kỳ vọng.** Chỉ A đổi tên. B giữ nguyên tên ở cả hai thời điểm.

**Thực tế.** PUT trả 200. Bảng không còn dòng tên P15 Product B trước reload. Sau reload tên B trở lại đúng, bản ghi B trong SQLite vẫn giữ nguyên. Ảnh cuối ca được chụp sau reload, assertion trước reload nằm trong HTML report.

- [HW04-FR15-TC04 · chromium](screenshots/BUG-06-rename-TC04-chromium.png)
- [HW04-FR15-TC04 · firefox](screenshots/BUG-06-rename-TC04-firefox.png)
- [HW04-FR15-TC04 · webkit](screenshots/BUG-06-rename-TC04-webkit.png)

## BUG-07 · Web Admin lưu được tên sản phẩm dài 256 ký tự

**Feature** FR15  
**TC phát hiện** HW04-FR15-TC08  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Trung bình

### Các bước tái hiện

1. Đăng nhập Web Admin và mở form thêm sản phẩm.
2. Nhập tên gồm 256 chữ A, giá 100.000 ₫, danh mục Điện thoại. Lưu và tải lại danh sách.

**Kỳ vọng.** Giới hạn tên ở 255 ký tự hoặc từ chối lưu tên vượt giới hạn.

**Thực tế.** API trả 200 và tạo ID. Dòng sản phẩm với tên 256 ký tự vẫn có mặt sau reload.

- [HW04-FR15-TC08 · chromium](screenshots/BUG-07-long-name-TC08-chromium.png)
- [HW04-FR15-TC08 · firefox](screenshots/BUG-07-long-name-TC08-firefox.png)
- [HW04-FR15-TC08 · webkit](screenshots/BUG-07-long-name-TC08-webkit.png)

## BUG-08 · Web Admin chấp nhận giá bằng 0, âm hoặc bỏ trống

**Feature** FR15  
**TC phát hiện** HW04-FR15-TC10, HW04-FR15-TC11, HW04-FR15-TC13, HW04-FR15-TC14  
**Trình duyệt** chromium, firefox, webkit  
**Mức độ nghiêm trọng** Cao

### Các bước tái hiện

1. Đăng nhập Web Admin và mở mục quản lý sản phẩm.
2. Thêm sản phẩm có tên hợp lệ, lần lượt dùng giá 0, −1 và để trống. Với sản phẩm A có giá 100.000 ₫, sửa giá thành 0 rồi lưu.

**Kỳ vọng.** Giá là trường bắt buộc và phải lớn hơn 0. Các lần thêm bị từ chối, sản phẩm A giữ giá cũ.

**Thực tế.** Ba lần thêm đều trả 200 và tạo ID. Khi sửa A thành giá 0, API cũng trả 200 và UI báo cập nhật thành công.

- [HW04-FR15-TC10 · chromium](screenshots/BUG-08-price-TC10-chromium.png)
- [HW04-FR15-TC11 · chromium](screenshots/BUG-08-price-TC11-chromium.png)
- [HW04-FR15-TC13 · chromium](screenshots/BUG-08-price-TC13-chromium.png)
- [HW04-FR15-TC14 · chromium](screenshots/BUG-08-price-TC14-chromium.png)
- [HW04-FR15-TC10 · firefox](screenshots/BUG-08-price-TC10-firefox.png)
- [HW04-FR15-TC11 · firefox](screenshots/BUG-08-price-TC11-firefox.png)
- [HW04-FR15-TC13 · firefox](screenshots/BUG-08-price-TC13-firefox.png)
- [HW04-FR15-TC14 · firefox](screenshots/BUG-08-price-TC14-firefox.png)
- [HW04-FR15-TC10 · webkit](screenshots/BUG-08-price-TC10-webkit.png)
- [HW04-FR15-TC11 · webkit](screenshots/BUG-08-price-TC11-webkit.png)
- [HW04-FR15-TC13 · webkit](screenshots/BUG-08-price-TC13-webkit.png)
- [HW04-FR15-TC14 · webkit](screenshots/BUG-08-price-TC14-webkit.png)
