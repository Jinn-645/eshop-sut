# Phiếu Human Review cho một feature

Ghi feature, phiên bản SUT, run ID, browser, reviewer và ngày. Điền **Đạt / Cần sửa / Không áp dụng** ở mỗi dòng, kèm ID test hoặc đường dẫn bằng chứng. Với “Không áp dụng”, ghi lý do.

| Điểm rà soát | Dấu hiệu cần điều tra | Bằng chứng cần xem | Kết luận |
|---|---|---|---|
| Oracle độc lập | Expected sao chép từ phép tính của SUT | Trích yêu cầu và tính tay một ca danh nghĩa, một ca biên | |
| Dữ liệu ngoài | ID trùng, thiếu nhóm, TC khác tên nhưng cùng đầu vào | Schema, danh sách ID duy nhất, bảng phân lớp và hai phía của biên | |
| Locator | Chọn dòng đầu tiên, CSS theo vị trí hoặc label không liên kết | DOM thật, role/name và ID của bản ghi mục tiêu | |
| Điều kiện đầu | Chờ bằng timeout cố định hoặc gọi isVisible() một lần rồi bỏ qua nhập liệu | Giá trị form ngay trước submit, ví dụ tổng đơn thực tế 0 hay 400.000 ₫ | |
| Cô lập | Hai browser dùng chung tài khoản, mã hoặc dữ liệu còn từ lần trước | User/record ID theo TC, số lượt dùng trước test, log teardown khi fail | |
| Phản hồi API | Bắt response sau click hoặc nhận nhầm request tải nền | Method, URL, ID, status, body và thứ tự action | |
| DOM và persistence | Dùng mỗi toast hoặc chỉ nhìn ảnh sau F5 | validity trước reload, UI tức thời, GET/SQLite sau reload và bản ghi đối chứng | |
| Xóa sản phẩm | Locator đếm dòng xong đọc innerText trong khi dòng biến mất | DELETE response, assertion tự chờ dòng biến mất, đọc lại theo ID | |
| Tổng hợp | Cộng chẩn đoán vào ma trận, bỏ skip hoặc điền số từ lần chạy cũ | JSON từng run, danh sách ID dự kiến, timestamp và banner thực sự hiển thị | |
| Triage | Mọi assertion fail đều thành bug hoặc pass sau retry xóa mất fail đầu | Expected/actual, ảnh đúng thời điểm, kết quả chẩn đoán riêng và nguyên nhân có bằng chứng | |

**Quyết định sau review:** chấp nhận kết quả, sửa automation rồi chạy lại, hoặc ghi lỗi SUT. Lưu run gốc và ghi rõ TC còn thiếu bằng chứng.
