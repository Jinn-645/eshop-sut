# Eshop HW05: cấu hình áp dụng, không phải yêu cầu chung

Đường dẫn tương đối tính từ repo HW05: `eshop-sut/backend/server.js`, `eshop-sut/backend/database.js`, `scripts/seed.js`, `data/`, `test-plans/`, `results/`, `reports/`. Không phụ thuộc ký tự ổ đĩa hoặc tài khoản Windows.

| Nhóm theo bài | Request trong flow hiện có |
|---|---|
| Auth-heavy | 01 POST /api/login; 02 GET /api/users/me |
| Read-heavy | 03 GET /api/categories; 04 GET /api/coupons; 05 GET /api/orders/my-orders |
| Transactional | 06 PUT /api/users/me; 07 POST /api/apply-coupon |

Xác minh code trước khi áp dụng: login trả token và user.id; 02/04/05/06 cần Bearer token. 07 không có middleware auth, nhận user_id để kiểm tra usage và chỉ đọc DB. 06 mới là thao tác ghi trong nhóm Transactional. Nhóm endpoint của bài không đồng nghĩa mọi request trong nhóm đều ghi DB.

`database.js` hiện reset bảng khi module được nạp. Restart backend xóa dữ liệu; không import module này từ verifier. Chu trình đã chọn: restart -> seed -> verify -> test, backend chạy liên tục đến hết test. JWT cũ có thể qua middleware nhưng dữ liệu user đã đổi/mất: không coi token còn hợp lệ là bằng chứng DB còn nguyên.

Seed hiện có: 2000 user tải + 10 user lockout + 2 mặc định, 11000 order theo phân bố 5/6 đơn, tổng 50 category, 100 coupon. Đây là thiết kế đang dùng, được phép thay đổi cho endpoint mới. CSV user gồm email,password,name,shipping_address,phone. CSV coupon có expected_status, expected_discount, expected_final, expected_error_contains, case_type. Để trống số tiền cho ca lỗi không trả các trường này.

Các lỗi đã thấy trong bộ chạy hiện tại:
- Công thức coupon percent: SAVE10 tổng 400000 trả discount=-3600000, final=4000000; PCT_001 tổng 500000 trả discount=-4500000, final=5000000.
- Ca SAVE10 tổng 300000 trả 400. Expected 200 dựa trên giả định mức tối thiểu bao gồm bằng ngưỡng, cần ghi nhãn giả định nghiệp vụ.
- Tài khoản lockout riêng: code tăng attempts +2 khi sai mật khẩu. Không suy ra tải cao tự gây lockout. Chỉ reset và ghi nhận khi xảy ra/được kiểm tra.

Load đang dùng 50 VU, ramp 60s, duration 360s; Stress năm nhóm cộng dồn 100/250/500/750/1000 VU trong 450s; Spike 20 -> 300 -> 20 trong 210s; Soak 500 VU với 60s ramp và 900s hold. Mức này là cấu hình bài, không phải giới hạn máy hay default cho mọi workload.

`references/eshop-analysis.json` nhận dạng đúng ba failureMessage đã thấy. Nếu assertion, locale hoặc dữ liệu thay đổi, cập nhật config sau khi kiểm chứng; failure không khớp giữ là unexpected, không nới regex để làm sạch kết quả.
