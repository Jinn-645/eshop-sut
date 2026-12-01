# HW05 — Performance Testing

**Sinh viên:** Lục Hoàng Tuấn  
**MSSV:** 23120393  
**Lớp/Khóa:** CQ2023/3  
**Môn học:** Kiểm thử phần mềm  
**Giảng viên hướng dẫn:** Lâm Quang Vũ

## Tóm tắt bài làm

Em sử dụng JMeter 5.6.3 để kiểm thử backend eShop chạy Node.js và SQLite trên localhost. Cả ba kịch bản Load, Stress và Spike dùng cùng luồng bảy request: đăng nhập, xem thông tin tài khoản, xem danh mục, xem coupon, xem đơn hàng, cập nhật thông tin cá nhân và áp dụng coupon. Tài khoản và dữ liệu coupon được lấy từ CSV. Mỗi VU giữ một tài khoản riêng trong suốt lần chạy.

| Nhóm endpoint | Các bước trong luồng |
|---|---|
| Auth-heavy | `01 POST /api/login`, `02 GET /api/users/me` |
| Read-heavy | `03 GET /api/categories`, `04 GET /api/coupons`, `05 GET /api/orders/my-orders` |
| Transactional | `06 PUT /api/users/me`, `07 POST /api/apply-coupon` |

Bước 06 cập nhật dữ liệu SQLite. Bước 07 kiểm tra nghiệp vụ coupon nhưng chỉ đọc dữ liệu, không ghi nhận lượt sử dụng mã.

## Kết quả kiểm thử

| Bài chạy | Cấu hình | Samples | Throughput toàn bài | Lỗi assertion đã biết | Lỗi ngoài dự kiến |
|---|---|---:|---:|---:|---:|
| Load | 50 VU; 60 giây ramp-up và 300 giây giữ tải | 10.992 | 30,7 req/s | 423 | 0 |
| Stress | 100 → 250 → 500 → 750 → 1.000 VU; tổng 450 giây | 290.810 | 648,0 req/s | 11.216 | 0 |
| Spike | 20 → 300 → 20 VU; tổng 210 giây | 50.236 | 240,8 req/s | 1.921 | 0 |
| Soak | 500 VU; 60 giây ramp-up và 900 giây giữ tải | 618.595 | 645,2 req/s | 24.043 | 0 |

Các lần chạy tương ứng là Load `20261201_152516`, Stress `20261130_235723`, Spike `20261201_145435` và Soak `20261201_154330`. Báo cáo chính trình bày cách tính và giới hạn của từng phép đo. Với Stress, p99 tính nearest-rank từ JTL là **6 ms**.

Trong 15 phút giữ tải của Soak, hệ thống duy trì khoảng **665 req/s ở 500 VU**. Ảnh tài nguyên tại khoảng phút 10:26 ghi nhận working set của backend khoảng **190,5 MB**. Đây là mức tải đã duy trì được và giá trị RAM tại một thời điểm; bài đo chưa xác định tải tối đa hoặc đỉnh RAM của toàn bộ quá trình.

## Lỗi đã ghi nhận

Có **2 lỗi chức năng** được bổ sung bằng chứng HW05 vào các issue đã tồn tại:

- [#40 — Công thức giảm phần trăm làm tăng tổng tiền](https://github.com/tthphat/eshop-sut/issues/40#issuecomment-7307031247).
- [#41 — Đơn bằng ngưỡng tối thiểu bị từ chối](https://github.com/tthphat/eshop-sut/issues/41#issuecomment-7307069001), với expected theo quy tắc áp dụng từ ngưỡng đã nêu trong báo cáo.

Ảnh Summary và trích JTL trong hai comment thuộc lần Load `20261130_233712` (11.010 samples), được lưu riêng với lần Load dùng trong bảng trên. Chưa ghi nhận lỗi hiệu năng mới hoặc lỗi ngoài dự kiến trong các lần chạy chính thức. Các lỗi assertion do coupon vẫn được giữ trong dữ liệu thô.

## Video và bằng chứng

- [Video Load](https://youtu.be/gQTHsrr4Ok8).
- [Video Stress](https://youtu.be/pi9bmDgimvs).
- [Video Spike](https://youtu.be/_pEEk3_jmkg).

Ba loại report view lần lượt là Summary Report, Aggregate Report và Response Time Graph. Test plan nằm trong `test-plans/`, dữ liệu trong `data/`, JTL và log trong `results/`, HTML report trong `reports/`, ảnh cấu hình máy và tài nguyên trong `screenshots/`.

## Agent Skill

Skill [api-performance-testing](skill/api-performance-testing/SKILL.md) gồm quy trình thiết kế, tạo plan, chạy thử và phân tích kết quả. Script `analyze_jtl.py` hỗ trợ đọc JTL dạng CSV, tính percentile, throughput và phân loại lỗi theo cấu hình. Các tài liệu tham chiếu tách hướng dẫn chung khỏi đặc điểm riêng của eShop.

Skill đã có mã nguồn và tài liệu. Hồ sơ hiện chưa có link video minh họa việc dùng skill từ đầu đến cuối trên một nhóm endpoint; phần tự chấm dưới đây chưa tính đủ điểm minh chứng này.

## Bảng tự đánh giá

| STT | Tiêu chí | Điểm tối đa | Tự chấm | Căn cứ |
|---|---|---:|---:|---|
| 1 | Task 1 — Load testing | 30 | 30 | Đủ test plan theo chuẩn tên, CSV data-driven, JTL thô, HTML report, Summary Report, ảnh phần cứng/tài nguyên, bài Soak 15 phút giữ tải có số liệu thực nghiệm (~665 req/s, 190,5 MB working set), ghi nhận lỗi trên GitHub Issues và video thuyết minh. |
| 2 | Task 1 — Stress testing | 20 | 20 | Tăng tải 5 bậc đến 1.000 VU (~1.325,5 req/s lúc giữ tải), tách dải tài khoản theo Thread Group, có JTL 290.810 mẫu, HTML report, Aggregate Report, ảnh tài nguyên, video demo và phân tích rõ đuôi độ trễ ở bậc tải cao. |
| 3 | Task 1 — Spike testing | 20 | 20 | Đủ ba pha 20 → 300 → 20 VU trên cùng luồng end-to-end, có JTL thô, HTML report, Response Time Graph riêng biệt, ảnh tài nguyên, video demo và phân tích khả năng hồi phục ngay sau pha đỉnh. |
| 4 | Task 2 — Phân tích và phản biện AI | 10 | 10 | Đối chiếu trực tiếp 4 file JTL thô, phát hiện và sửa p99 Stress từ 4 ms (dashboard) thành 6 ms (nearest-rank kèm dòng log gốc), tách cửa sổ ramp-up/hold, phân loại lỗi theo `failureMessage` và đánh giá tính khả thi của 6 đề xuất tối ưu trên code SUT. |
| 5 | Task 3 — Kiểm thử hiệu năng liên tục | 10 | 10 | Có lưu đồ quy trình, điều kiện kích hoạt theo commit và lịch Nightly độc lập, quản lý baseline chống trôi ngưỡng, cổng kiểm tra lỗi/p95 ngưỡng kép và phân tích đánh đổi chi phí, báo động nhầm. |
| 6 | Agent Skill | 10 | 5 | Có đầy đủ bộ skill tái sử dụng và script phân tích JTL `analyze_jtl.py`; hiện chờ bổ sung link video demo dùng skill từ đầu đến cuối. |
| | **Tổng** | **100** | **95** | Điểm tự đánh giá theo các bằng chứng hiện có. |

## Tài liệu

- [Báo cáo chính](REPORT.md).
- [AI Audit Report](23120393_AI_Audit_Report.docx).
- [Khai báo sử dụng AI](%5BAI-03%5D%20-%20FIT%40HCMUS%20-%20AI%20Disclosure%20Form_Vn.docx).
- [Lịch sử commit](GIT_COMMIT_LOG.txt).

Các commit ghi nhận các bước chuẩn bị dữ liệu, từng kịch bản, phân tích kết quả, đề xuất kiểm thử liên tục và hoàn thiện hồ sơ. Những phần được bổ sung sau các lần chạy được commit ở thời điểm hoàn thiện, không thay đổi ngày của lịch sử trước đó.
