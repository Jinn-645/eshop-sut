# Lời thoại video demo HW04

| Thời điểm | Màn hình |
|---|---|
| 00:00–01:00 | Terminal với `whoami` và `hostname`; cửa sổ Web Checkout |
| 01:00–02:00 | `data/fr09-coupon.json` và `tests/fr09-coupon.spec.ts`; PowerShell 7 tại thư mục HW04 |
| 02:00–03:00 | Commit `0655921`, `HW04/tests/fr09-coupon.spec.ts` dòng 104–105, 131–132, 152–153, 168 và 174 |
| 03:00–04:00 | Log các lượt trình duyệt; bảng ma trận ngày 18/11 |
| 04:00–05:00 | HTML report của FR-09 trên Chromium, Firefox và WebKit |
| 05:00–06:00 | Báo cáo lỗi, trace WebKit và Git log |

### 00:00–01:00

Em là Lục Hoàng Tuấn, MSSV 23120393. Đây là môi trường em dùng để chạy kiểm thử EShop. Bài của em gồm hồ sơ cá nhân, mã giảm giá và quản lý sản phẩm. Trong video này em tập trung vào mã giảm giá vì chức năng này có cả điều kiện áp mã lẫn kết quả thanh toán.

### 01:00–02:00

Em lưu đầu vào và expected result trong JSON. Mỗi ca có ID riêng để em tìm lại trong report. Với ca tính phần trăm, em đối chiếu tổng trước giảm, tiền giảm và tổng cuối với dữ liệu đã tính theo đặc tả. Em bắt đầu chạy feature mã giảm giá trên ba trình duyệt. Kết quả buổi quay nằm trong thư mục có thời điểm riêng. Trong lúc Playwright chạy, em mở lại phần sửa kịch bản Checkout.

```powershell
$demo = "evidence/runs/demo-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
$env:STUDENT_ID = '23120393'
foreach ($browser in 'chromium', 'firefox', 'webkit') {
    $env:RUN_TIMESTAMP = [DateTimeOffset]::Now.ToString('o')
    $env:PLAYWRIGHT_HTML_OUTPUT_DIR = "$demo/$browser/html"
    $env:PLAYWRIGHT_RESULTS_DIR = "$demo/$browser/results"
    & node node_modules/@playwright/test/cli.js test tests/fr09-coupon.spec.ts "--project=$browser" --workers=1
}
Remove-Item Env:RUN_TIMESTAMP,Env:PLAYWRIGHT_HTML_OUTPUT_DIR,Env:PLAYWRIGHT_RESULTS_DIR
```

```powershell
git show 0655921 -- ':(top)HW04/tests/fr09-coupon.spec.ts'
```

### 02:00–03:00

Ở bản đầu, test còn đọc thông báo mã giảm giá sau khi bấm đặt hàng. Form rời khỏi màn hình nên locator không còn phần tử để kiểm tra. Commit 0655921 đưa các assertion form lên trước. Dòng 131 và 152 kiểm tra thông báo áp mã theo từng nhánh. Sau đó dòng 168 mới xác nhận đặt hàng. Phần dưới kiểm tra màn kết quả thanh toán. Nhờ vậy timeout ở form không còn che câu hỏi em cần kiểm tra về kết quả đơn hàng.

### 03:00–04:00

Một nhóm tương ứng với một feature và một trình duyệt. Ma trận lưu ngày 18 tháng 11 có chín nhóm. Tính theo ID em có 42 ca, tính theo trình duyệt có 126 lượt. Bản đã lưu ghi 74 pass và 52 fail. Số trong lần chạy demo được đọc từ report mới của riêng FR-09.

### 04:00–05:00

Trên mỗi report, em đối chiếu tên trình duyệt, dòng Run by mang MSSV của em và thời gian chạy. Đây là ca mã giảm giá bị từ chối khi tổng đơn đúng ngưỡng. Theo đặc tả, bằng ngưỡng đã đủ điều kiện nếu những điều kiện còn lại thỏa mãn. Report cho em xem assertion nào thất bại và dữ liệu dùng trong ca.

### 05:00–06:00

Báo cáo lỗi quy 48 lượt fail của ma trận cũ về tám lỗi đã ghi nhận. Bốn lượt WebKit còn lại được phân tích riêng. Ví dụ, khi một ca coupon bắt đầu với tổng đơn bằng 0 thay vì 400.000 đồng, em cần xử lý chứng cứ về dữ liệu đầu vào trước khi kết luận sai ở coupon. Git log ghi lại phần thay đổi test, còn trace và ảnh giúp đối chiếu kết luận.
