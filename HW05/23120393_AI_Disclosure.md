# Biểu mẫu Khai báo Sử dụng AI — HW05 Performance Testing

## 1. Thông tin Môn học & Sinh viên

| Mục | Giá trị |
|---|---|
| Môn học: | Kiểm thử phần mềm |
| Mã bài tập: | HW05 (HW05-AI) |
| Tên bài tập: | Performance Testing |
| Cấp độ AI (1–5): | Cấp 5 – AI Exploration (chiến lược AI-first) |
| Ngày: | 01/12/2026 |
| Họ tên sinh viên: | Lục Hoàng Tuấn |
| MSSV: | 23120393 |

## 2. Câu hỏi Khai báo

### 1. Công cụ AI đã dùng:
Em sử dụng Google Antigravity (tích hợp mô hình Gemini) trong quá trình thực hiện bài tập này.

Công cụ này được em dùng xuyên suốt các bước từ khảo sát mã nguồn SUT, viết script tạo dữ liệu mẫu, dựng bốn file JMeter (.jmx) cho đến tổng hợp thống kê ban đầu từ các file JTL.

Ở bước hoàn thiện, em tiếp tục dùng Google Antigravity (Gemini) để hỗ trợ vẽ lưu đồ kiểm thử liên tục, đóng gói bộ skill tái sử dụng (api-performance-testing) và rà soát lại hồ sơ nộp bài.

### 2. Giai đoạn nào của bài tập có dùng AI:
`[X] brainstorm  [X] outline  [X] viết nháp  [X] phản hồi  [X] sửa chữa  [X] code  [X] phân tích dữ liệu  [ ] thiết kế đồ hoạ  [X] khác.`

Ở giai đoạn chuẩn bị và thực thi (Task 1), em dùng AI để tra cứu danh sách endpoint trong server.js, lên phương án tạo dữ liệu CSV qua seed.js và sinh khung XML cho các kịch bản Load, Stress, Spike và Soak.

Ở giai đoạn đọc kết quả (Task 2), em đưa các file log JTL chính thức cho AI tổng hợp thống kê ban đầu, sau đó em tự tính lại phân vị p99, tách giai đoạn tăng tải với giữ tải và kiểm tra lại từng đề xuất tối ưu trên code thực tế.

Ở phần "khác" (Task 3 và Mục 7), em nhờ AI hỗ trợ vẽ lưu đồ Mermaid cho quy trình kiểm thử hiệu năng liên tục, viết công cụ đọc JTL trong bộ Agent Skill và chỉnh lại câu chữ trình bày trong báo cáo.

### 3. Prompt / nhiệm vụ chính cho AI:
- Prompt 1 (Lượt #9 – Rà soát và sửa JMeter plan): "CSV user hiện vẫn đổi theo vòng lặp. Sửa để mỗi VU giữ một tài khoản cố định suốt lần chạy, không trùng VU khác. Duration đang 300, sửa thành tổng 360s cho đúng thiết kế. Kiểm tra lại scheduler vì đang đặt ${__P(scheduler,true)} trong boolProp; bảo đảm chế độ chạy theo thời gian và chế độ smoke theo số vòng thực sự hoạt động. Thêm điều kiện bỏ qua 02–07 nếu login thất bại hoặc không lấy được token/userId. Assertion 01–06 bổ sung kiểm tra nội dung cần thiết, không chỉ HTTP 200."
- Prompt 2 (Lượt #16 – Phản biện phân tích JTL ở Task 2): "JTL thấy p99 toàn bài Stress là 6 ms, không phải 4 ms. Kiểm tra lại và nêu cách tính percentile. Mức 1274 req/s là trung bình đoạn cuối có cả ramp-up, đừng gọi là throughput đỉnh hay mức giữ cố định 1000 VU. Tách rõ cửa sổ tăng tải và giữ tải, ghi mốc thời gian dùng. Các giải thích endpoint nhanh/chậm do số dòng hoặc payload chỉ nên ghi là giả thuyết. Kết luận lỗi coupon phải dựa trên failureMessage, không chỉ vì tỷ lệ lỗi gần như không đổi."
- Prompt 3 (Lượt #22 – Chỉnh quy trình kiểm thử liên tục ở Task 3): "Nightly cần đường kích hoạt riêng, không phụ thuộc có commit đổi backend. Mỗi bài và lần chạy xác nhận đều phải restart, seed, verify, tính lại chi phí theo đó. Known issue đừng lọc chỉ bằng tiền tố failureMessage, phải khớp đúng ca và dấu hiệu lỗi đã biết để không bỏ sót lỗi mới. Chỉ tách khi phân loại lỗi, không loại khỏi p95. Baseline phải cùng cấu hình và thời lượng test; bản Load 2 phút cần baseline riêng."

*(Toàn bộ nguyên văn 23 lượt prompt và phản hồi chi tiết của AI đã được em đính kèm đầy đủ trong file 23120393_AI_Audit_Report.docx.)*

### 4. Phần cụ thể AI đóng góp:
- AI viết bản nháp đầu tiên cho script scripts/seed.js, cấu trúc dữ liệu trong data/*.csv, bốn file JMeter trong test-plans/ (Load, Stress, Spike, Soak), bảng tổng hợp số liệu sơ bộ từ JTL, lưu đồ Mermaid ở Mục 14 và khung mã nguồn cho skill/api-performance-testing.
- Em trực tiếp phát hiện lỗi và sửa lại các phần: bỏ retry lệnh POST và thêm ca biên 300.000đ trong seed.js; thay CSVDataSet bằng JSR223PreProcessor gán tài khoản cố định không dùng phép chia lấy dư, sửa thẻ boolProp scheduler và thêm IfController trong cả bốn file JMX.
- Trong báo cáo, em tự đối chiếu và sửa lại p99 của bài Stress từ 4 ms thành 6 ms theo JTL thô, tách thông lượng giai đoạn giữ 1.000 VU (1.325,5 req/s) khỏi trung bình cả bậc (1.274 req/s), bác bỏ các nhận định chưa có căn cứ về SQLite WAL / connection pool và chỉnh lại cổng kiểm tra lỗi của lưu đồ CI.
- AI hoàn toàn KHÔNG tham gia vào việc chạy các bài đo tải chính thức trên máy cá nhân, chụp màn hình theo dõi tài nguyên và cấu hình phần cứng (dxdiag), ghi nhận lỗi kèm bằng chứng lên GitHub Issues (#40, #41), quay video demo và thu âm giọng thuyết minh tiếng Việt của em.

### 5. Cách tôi rà soát / chỉnh sửa / xác minh đầu ra AI:
- Với mã nguồn và dữ liệu: em mở trực tiếp server.js và database.js đọc từng route, middleware authenticateToken và câu lệnh SQL để kiểm tra quyền truy cập, hành vi xóa bảng khi khởi động lại server và công thức tính giảm giá bị sai ở bước áp coupon.
- Với các file JMeter: em mở kiểm tra cấu trúc XML của file .jmx, sau đó chạy smoke test ở mức nhỏ (1 VU × 1 vòng và 1 VU × 11 vòng) rồi mở file .jtl kiểm tra số sample, phản hồi khi login lỗi 401 và nội dung failureMessage trước khi cho chạy tải lớn.
- Với số liệu hiệu năng: em không chép nguyên con số trên bảng HTML dashboard mà tính lại trực tiếp từ 4 file .jtl thô theo phương pháp nearest-rank, kiểm tra mốc timestamp đầu/cuối để tách phần tăng tải khỏi phần giữ tải và lọc từng mã lỗi cụ thể.
- Với các nhận định kỹ thuật và đề xuất tối ưu: em đối chiếu lại với thiết kế một kết nối SQLite duy nhất của ứng dụng và số liệu đo thực tế (0 lỗi SQLITE_BUSY), cái nào chưa chạy thử nghiệm chứng minh được thì ghi rõ là giả thuyết cần kiểm chứng thêm.

### 6. Trích dẫn (nếu môn yêu cầu):
- [1] Google. (2026). Google Antigravity [AI-powered IDE and agent platform]. https://antigravity.google/
- [2] Google DeepMind. (2026). Gemini [Large language model]. https://gemini.google.com/

Nhật ký đối chiếu nguyên văn của toàn bộ 23 lượt làm việc với Google Antigravity (Gemini) được đính kèm trong phụ lục 23120393_AI_Audit_Report.docx.

Ngoài công cụ nêu trên, em không sử dụng thêm công cụ AI nào khác trong bài tập này.

## 3. Cam đoan Trung thực

*Bằng việc ký tên dưới đây, tôi cam đoan thông tin khai báo ở trên là chính xác và đầy đủ. Tôi hiểu rằng việc không khai báo hoặc khai báo sai lệch về việc dùng AI sẽ bị coi là vi phạm liêm chính học thuật và có thể dẫn đến điểm 0 cho bài tập cùng việc bị chuyển lên hội đồng kỷ luật.*

| Mục | Giá trị |
|---|---|
| Họ tên sinh viên (in hoa): | LỤC HOÀNG TUẤN |
| MSSV: | 23120393 |
| Lớp / Khoá: | CQ2023/3 |
| Môn học: | Kiểm thử phần mềm |
| Giảng viên: | Lâm Quang Vũ |
| Ngày: | 01/12/2026 |
| Chữ ký: |  |
