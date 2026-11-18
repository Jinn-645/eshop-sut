# HW04 · Automation Testing

**Lục Hoàng Tuấn · 23120393**  
**EShop Web · Ma trận thực thi ngày 18/11/2026**

## 1. Thông tin sinh viên

| Họ và tên | MSSV | Bài tập |
|---|---|---|
| Lục Hoàng Tuấn | 23120393 | HW04 – Automation Testing |

## 2. Phạm vi

| Pool | Feature | Số ca | Giao diện |
|---|---|---:|---|
| A | FR-04 · Quản lý hồ sơ cá nhân | 15 | Web khách hàng |
| B | FR-09 · Mã giảm giá | 13 | Checkout web |
| C | FR-15 · Quản lý sản phẩm | 14 | Web Admin |

Ba chức năng kế thừa từ HW02. FR-20 thuộc ứng dụng mobile, ngoài phạm vi bài HW04.

## 3. Môi trường SUT

EShop chạy trên Windows 11, Node.js v24.15.0 và Playwright Test 1.65.1 theo [hồ sơ môi trường](environment.md). Backend Express/SQLite dùng cổng 3000, web khách hàng dùng 5173 và web quản trị dùng 5174. Ma trận chạy trên Chromium, Firefox và WebKit, mỗi tiến trình dùng một worker. Ba thư mục mã nguồn SUT không có thay đổi trong phần lịch sử HW04 đối chiếu với mốc nền `5efdc46`. Tệp SQLite trong cây làm việc có thay đổi dữ liệu. Ma trận lưu thời gian, kết quả và đường dẫn chứng cứ theo từng lượt, nhưng không khóa snapshot Git của mã kiểm thử.

## 4. Truy vết HW02 và phạm vi chưa tự động hóa

[Bảng truy vết](test-case-mapping.md) nối yêu cầu, ID HW02, ID HW04, fixture, thao tác UI và kết quả mong đợi. Ví dụ, FR-04 sử dụng lại các biên số điện thoại và kiểm tra email bị khóa; FR-09 chuyển điều kiện tổng đơn và lượt sử dụng sang Checkout; FR-15 kiểm tra CRUD và giá, độ dài tên qua Web Admin.

| Feature | Các ca giữ ngoài bộ UI và lý do |
|---|---|
| FR-04 | Ca kiểm tra trực tiếp API và các tổ hợp chưa có quy tắc rõ như trim số điện thoại, địa chỉ rỗng, tên rất dài. |
| FR-09 | Lượt dùng vượt trần không tạo được qua luồng thường sau khi hệ thống chặn tại trần; các ca quanh biên tiền theo bước 1 đồng và làm tròn còn thiếu quy tắc. |
| FR-15 | Web Admin không có màn chi tiết theo ID. Phạm vi xóa chỉ gồm bản ghi độc lập; sản phẩm có đơn hàng tham chiếu và chính sách tên chỉ có dấu cách còn thiếu căn cứ. |

## 5. Quy trình AI-First

Bước đầu xác định phạm vi từ đề và HW02. Tiếp theo là chuyển ca thành dữ liệu JSON, khảo sát DOM, dựng Page Object và fixture. Mỗi feature bắt đầu bằng bản nháp chạy trên Chromium rồi sửa theo lỗi cụ thể từ log và trace. Cuối cùng, ma trận 3 × 3 lưu kết quả Playwright, các ảnh thất bại và dữ liệu đối chiếu. [AI Audit](ai-audit.md) ghi nguồn tương tác và [AI Review](ai-review.md) nối các nhận xét với commit và bằng chứng.

## 6. Kiến trúc và assertion

Mỗi dòng JSON sinh một test có ID riêng. Page Object chứa locator và thao tác trang. Fixture chuẩn bị trạng thái; các bước chính thực hiện trên UI, còn API được dùng để thiết lập hoặc đối chiếu khi cần. Bốn mẫu kiểm tra xuất hiện trong suite gồm trạng thái hiển thị (`toBeVisible`), quyền chỉnh sửa (`toBeDisabled`), giá trị form (`toHaveValue`) và so sánh dữ liệu như số tiền hoặc trạng thái lưu (`toBe`). Assertion mềm hỗ trợ thu nhiều quan sát độc lập trong cùng một ca.

## 7. Kết quả thực thi

Nguồn là ma trận `20261118-113423-939`. Số Test tính theo ID duy nhất; số lượt bên dưới tính theo mỗi ID trên mỗi trình duyệt.

| Feature | Browser | Lượt TC | Pass | Fail | Skip | HTML |
|---|---|---:|---:|---:|---:|---|
| FR-04 | chromium | 15 | 9 | 6 | 0 | [Report](../reports/fr04-profile-chromium/index.html) |
| FR-04 | firefox | 15 | 9 | 6 | 0 | [Report](../reports/fr04-profile-firefox/index.html) |
| FR-04 | webkit | 15 | 8 | 7 | 0 | [Report](../reports/fr04-profile-webkit/index.html) |
| FR-09 | chromium | 13 | 9 | 4 | 0 | [Report](../reports/fr09-coupon-chromium/index.html) |
| FR-09 | firefox | 13 | 9 | 4 | 0 | [Report](../reports/fr09-coupon-firefox/index.html) |
| FR-09 | webkit | 13 | 7 | 6 | 0 | [Report](../reports/fr09-coupon-webkit/index.html) |
| FR-15 | chromium | 14 | 8 | 6 | 0 | [Report](../reports/fr15-products-chromium/index.html) |
| FR-15 | firefox | 14 | 8 | 6 | 0 | [Report](../reports/fr15-products-firefox/index.html) |
| FR-15 | webkit | 14 | 7 | 7 | 0 | [Report](../reports/fr15-products-webkit/index.html) |

**Tổng cộng 42 ca, 126 lượt thực thi, 74 pass, 52 fail, 0 skip và 9 lượt feature/browser.** Trên từng trình duyệt, Chromium đạt 26/42, Firefox đạt 26/42 và WebKit đạt 22/42. Báo cáo HTML và timestamp có trong [manifest](../reports/run-manifest.json). Bốn lượt WebKit kiểm tra lại riêng nằm ngoài tổng số trên.

Ma trận ngày 18/11 có chạy FR09-TC13. Cấu hình trong cây làm việc sau đó bỏ qua ca này khi bật chế độ ma trận. Hai spec FR-09 và FR-15 có thay đổi chưa commit tại thời điểm tổng hợp. Kết quả trong bảng thuộc bộ bằng chứng đã lưu; kết quả cho cây làm việc hiện tại còn cần một lần chạy mới.

## 8. Human Review và Gap Analysis

| Feature | Vấn đề trong bản nháp | Cách sửa và điều quan sát được |
|---|---|---|
| FR-04 | Assertion dừng trước khi thấy hồ sơ lưu ra sao; thiếu hai ca tên rỗng và toàn dấu cách. | `259708b` bổ sung ca tên và siết kiểm tra thông báo. `9cc9b84` dùng assertion mềm và thu thêm dữ liệu sau reload. |
| FR-09 | Kịch bản kiểm tra trạng thái mã sau thao tác đặt hàng, lúc form đã rời DOM. | `0655921` kiểm tra form ở dòng 104–163 trước thao tác đặt hàng ở dòng 168. `5aa5217` mở rộng các kiểu assertion và bằng chứng đa trình duyệt. |
| FR-15 | Assertion HTTP dừng sớm và có fallback 200; một số quan sát về sản phẩm B bị mất khi ca dừng. | `ea1366c` ghi nhận đợt sửa assertion và cô lập fixture. Bằng chứng trước và sau reload giúp phân biệt tên hiển thị sai với dữ liệu thực sự đổi. |

Bốn lượt WebKit còn lại gồm FR04-TC14, FR09-TC04/TC10 và FR15-TC05. Lần chẩn đoán riêng có 1 pass, 3 fail. Chứng cứ gồm cờ validation chưa xuất hiện, tổng đơn 0 ở khâu chuẩn bị và locator đọc dòng đúng lúc dòng bị xóa. Bốn lượt này chưa đủ căn cứ để kết luận lỗi SUT.

## 9. Lỗi và GitHub Issues

48 lượt fail được đối chiếu với 8 lỗi trong [báo cáo lỗi và ảnh](../bugs/bug-report.md). Tám [bản nháp issue](../bugs/github-issues-drafts/) chưa có URL issue đã đăng.

| ID | Lỗi |
|---|---|
| BUG-01 | Điều kiện kiểm tra số điện thoại trên form hồ sơ bị đảo. |
| BUG-02 | Form lưu được họ tên chỉ chứa khoảng trắng. |
| BUG-03 | SAVE10 làm tổng thanh toán tăng gấp 10. |
| BUG-04 | Coupon bị từ chối tại đúng ngưỡng tổng tối thiểu. |
| BUG-05 | Checkout chấp nhận mã khi thiếu phiên xác thực. |
| BUG-06 | Sửa tên một sản phẩm làm các dòng khác hiển thị sai tên. |
| BUG-07 | Web Admin lưu được tên dài 256 ký tự. |
| BUG-08 | Web Admin chấp nhận giá bằng 0, âm hoặc bỏ trống. |

## 10. Agent Skill

[Agent Skill](../agent-skill/SKILL.md) tổ chức công việc thành bốn pha, từ lập dữ liệu và Page Object đến kiểm tra nhiều tầng, chạy ma trận và phân loại lỗi. Nhật ký #11 ghi kết quả xác thực schema trên 42 dòng, kiểm tra TypeScript và smoke tìm sản phẩm qua ba trình duyệt. Các lượt smoke thuộc phần kiểm tra skill. Video minh chứng chưa ghi nhận.

## 11. Tự đánh giá

| Tiêu chí | Điểm tối đa | Điểm tự chấm |
|---|---:|---|
| Task 1 · Feature A | 25 | — |
| Task 1 · Feature B | 25 | — |
| Task 1 · Feature C | 25 | — |
| Task 2 · Demo video | 15 | — |
| Agent Skills | 10 | — |
| **Total** | **100** | **Chưa chốt** |

Mốc tự chấm tham khảo sau khi đủ bằng chứng bàn giao: **090–095/100**.

Có 8 commit địa phương thay đổi file spec trong [Git log](../submission/git_commit_log.txt). Fork đang trỏ vào nhánh từ trước phần HW04. Video demo, video minh chứng skill và liên kết Issues hiện chưa có trong [hồ sơ bàn giao](../submission/links.md).

**Phụ lục** · [AI Audit](ai-audit.md) · [AI Critique](ai-critique.md)
