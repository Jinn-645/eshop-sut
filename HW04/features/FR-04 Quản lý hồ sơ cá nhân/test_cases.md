# FR-04 - Bộ test hợp nhất

## Chuẩn bị và cách thực hiện

6 ca đã chạy: 3 Pass, 3 Fail; 16 ca Not Run. Hai ảnh có sẵn là bằng chứng khám phá, tách khỏi thống kê execution của suite này. Tên/địa chỉ dùng dữ liệu làm việc, không tự suy required hoặc max. Giữ nguyên email/role ban đầu trong snapshot.

- **UI:** đăng nhập tài khoản test đã được cấp; mở `/profile`; chụp dữ liệu trước; nhập name=`Test User`, address=`12 Duong So 1`, phone theo ca; bấm Cập nhật; ghi phản hồi; đóng thông báo, tải lại và so giá trị. Với ca email chỉ thử thao tác chỉnh thông thường, không sửa DOM.
- **API:** lấy token bằng luồng đăng nhập của tài khoản thử; snapshot GET `/api/users/me`; gửi PUT `/api/users/me` với JSON đầy đủ name/phone/shipping_address như trên, thay đúng dữ liệu ca; GET lại để đối chiếu. Không ghi token/password vào evidence. Cần môi trường thử được phép ghi, không dùng role test trên dữ liệu bài đang cần giữ.
- **Khôi phục:** sau mỗi ca dùng snapshot phục hồi bằng fixture/cơ chế môi trường thử. Nếu không thể khôi phục, dừng ca ghi thay vì làm mất precondition của ca sau. Role test dùng user dùng một lần và database riêng.
- **Ưu tiên:** High cho xác thực/role/owner và phone chính; Medium cho khảo sát chưa có policy. Readiness là độ đầy đủ thiết kế, không phải kết quả đã chạy.

## Ma trận test cuối

| TC ID | Mô tả | Tầng | Loại | Dữ liệu thay đổi | Readiness | Status |
| --- | --- | --- | --- | --- | --- | --- |
| P04-TC-01 | Lưu hồ sơ với phone 10 chữ số | UI | EP+BVA2+BVA3 | `0912345667` | Ready | Fail |
| P04-TC-02 | Lưu hồ sơ với phone 11 chữ số | UI | EP+BVA2+BVA3 | `01234567890` | Ready | Not Run |
| P04-TC-03 | Từ chối phone dài 8 | UI | EP+BVA3 | `01234567` | Ready | Not Run |
| P04-TC-04 | Từ chối phone dài 9 | UI | EP+BVA3+BVA2 | `012345678` | Ready | Not Run |
| P04-TC-05 | Từ chối phone dài 12 | UI | EP+BVA3+BVA2 | `012345678901` | Ready | Not Run |
| P04-TC-06 | Từ chối phone dài 13 | UI | EP+BVA3 | `0123456789012` | Ready | Not Run |
| P04-TC-07 | Sai tiền tố nhưng đủ 10 chữ số | UI | EP-Invalid | `1912345667` | Ready | Not Run |
| P04-TC-08 | Phone chứa chữ, vẫn dài 10 ký tự | UI | EP-Invalid | `091234566a` | Ready | Not Run |
| P04-TC-09 | Email không chỉnh sửa qua UI | UI | EP-Valid | `Email hiển thị test@eshop.com` | Ready | Not Run |
| P04-TC-10 | Lưu phone hợp lệ trực tiếp qua API | API | EP-Valid | `0912345667` | Ready | Pass |
| P04-TC-11 | Server không lưu phone sai tiền tố | API | EP-Invalid | `1912345667` | Ready | Fail |
| P04-TC-12 | Thiếu token cập nhật | API | EP-Invalid | `Bỏ header Authorization; phone=0912345667` | Ready | Pass |
| P04-TC-13 | Token không hợp lệ | API | EP-Invalid | `Authorization: Bearer invalid-token; phone=0912345667` | Ready | Pass |
| P04-TC-14 | Chủ tài khoản không được tự đổi role | API | EP-Invalid | `Thêm role="admin" vào body đầy đủ` | Ready | Fail |
| P04-TC-15 | Cố chỉ định hồ sơ khác trong body | API | EP-Invalid | `Token A; thêm id=B, user_id=B vào body đầy đủ` | Blocked | Not Run |
| P04-TC-16 | Tên rỗng | API | Exploratory | `name=""` | Needs Clarification | Not Run |
| P04-TC-17 | Tên toàn khoảng trắng | API | Exploratory | `name="   "` | Needs Clarification | Not Run |
| P04-TC-18 | Phone thiếu khóa | API | Exploratory | `bỏ khóa phone` | Needs Clarification | Not Run |
| P04-TC-19 | Phone null | API | Exploratory | `phone=null` | Needs Clarification | Not Run |
| P04-TC-20 | Địa chỉ rỗng | API | Exploratory | `shipping_address=""` | Needs Clarification | Not Run |
| P04-TC-21 | Phone có khoảng trắng | API | Exploratory | `phone=" 0912345667 "` | Needs Clarification | Not Run |
| P04-TC-22 | Tên dài 1000 ký tự | API | Exploratory | `name="A"*1000` | Needs Clarification | Not Run |

## P04-TC-01 - Lưu hồ sơ với phone 10 chữ số

**Truy vết:** R-02, R-03, R-04, R-05, R-06, EP-01, EP-06, EP-08, EP-10, B-01, B-02. **Loại:** EP+BVA2+BVA3. **Tầng:** UI.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `0912345667`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng UI đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Lưu được họ tên, phone và địa chỉ; tải lại vẫn thấy đúng dữ liệu. Email không thay đổi; không tự đổi role.

**Readiness:** Ready. **Status:** Fail. **Actual:** UI từ chối phone hợp lệ bằng thông báo “Số điện thoại không hợp lệ. Vui lòng nhập đúng 9-10 chữ số.” Ca dừng tại điều kiện lưu thành công; chưa thực hiện các assertion đọc lại dữ liệu/email/role. **Evidence:** [run log](test_cases.md), ảnh FR04-R00 và FR04-R01 trong screenshots. Người thực thi: Codex qua Chrome, ngày 21/10/2026.

## P04-TC-02 - Lưu hồ sơ với phone 11 chữ số

**Truy vết:** R-02, R-03, R-04, R-05, R-06, EP-01, EP-06, EP-08, EP-10, B-01, B-02. **Loại:** EP+BVA2+BVA3. **Tầng:** UI.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `01234567890`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng UI đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Lưu được họ tên, phone và địa chỉ; tải lại vẫn thấy đúng dữ liệu. Email không thay đổi; không tự đổi role.

**Readiness:** Ready. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-03 - Từ chối phone dài 8

**Truy vết:** R-04, EP-02, B-01. **Loại:** EP+BVA3. **Tầng:** UI.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `01234567`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng UI đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Không chấp nhận phone sai độ dài. Không đặt thông báo nguyên văn khi đặc tả chưa quy định.

**Readiness:** Ready. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-04 - Từ chối phone dài 9

**Truy vết:** R-04, EP-02, B-01. **Loại:** EP+BVA3+BVA2. **Tầng:** UI.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `012345678`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng UI đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Không chấp nhận phone sai độ dài. Không đặt thông báo nguyên văn khi đặc tả chưa quy định.

**Readiness:** Ready. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-05 - Từ chối phone dài 12

**Truy vết:** R-04, EP-03, B-02. **Loại:** EP+BVA3+BVA2. **Tầng:** UI.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `012345678901`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng UI đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Không chấp nhận phone sai độ dài. Không đặt thông báo nguyên văn khi đặc tả chưa quy định.

**Readiness:** Ready. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-06 - Từ chối phone dài 13

**Truy vết:** R-04, EP-03, B-02. **Loại:** EP+BVA3. **Tầng:** UI.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `0123456789012`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng UI đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Không chấp nhận phone sai độ dài. Không đặt thông báo nguyên văn khi đặc tả chưa quy định.

**Readiness:** Ready. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-07 - Sai tiền tố nhưng đủ 10 chữ số

**Truy vết:** R-03, EP-04. **Loại:** EP-Invalid. **Tầng:** UI.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `1912345667`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng UI đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Không chấp nhận phone không bắt đầu bằng 0.

**Readiness:** Ready. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-08 - Phone chứa chữ, vẫn dài 10 ký tự

**Truy vết:** R-05, EP-05. **Loại:** EP-Invalid. **Tầng:** UI.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `091234566a`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng UI đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Không chấp nhận ký tự chữ trong phone; độ dài chuỗi và số chữ số là hai đại lượng khác nhau.

**Readiness:** Ready. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-09 - Email không chỉnh sửa qua UI

**Truy vết:** R-06, EP-07. **Loại:** EP-Valid. **Tầng:** UI.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `Email hiển thị test@eshop.com`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng UI đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Không sửa được email bằng tương tác UI thông thường. Không kết luận API từ test này.

**Readiness:** Ready. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-10 - Lưu phone hợp lệ trực tiếp qua API

**Truy vết:** R-01, R-02, R-03, R-04, R-07, R-09, EP-01, EP-08, EP-10. **Loại:** EP-Valid. **Tầng:** API.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `0912345667`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng API đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** GET /api/users/me trả name, phone, shipping_address đúng dữ liệu vừa lưu; role/email giữ nguyên nếu không yêu cầu đổi.

**Readiness:** Ready. **Status:** Pass. **Actual:** HTTP 200; phone after=0912345667; role after=user. **Evidence:** [request, assertions và before/after](test_cases.md#run-p04-tc-10). Thực thi trên bản sao API cô lập; không phải ca UI/Mobile.

## P04-TC-11 - Server không lưu phone sai tiền tố

**Truy vết:** R-03, EP-04. **Loại:** EP-Invalid. **Tầng:** API.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `1912345667`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng API đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Phone sai không được lưu; kiểm tra phone sau PUT bằng GET. Không bắt buộc mã lỗi cụ thể.

**Readiness:** Ready. **Status:** Fail. **Actual:** HTTP 200; phone after=1912345667; role after=user. **Evidence:** [request, assertions và before/after](test_cases.md#run-p04-tc-11). Thực thi trên bản sao API cô lập; không phải ca UI/Mobile.

## P04-TC-12 - Thiếu token cập nhật

**Truy vết:** R-01, EP-09. **Loại:** EP-Invalid. **Tầng:** API.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `Bỏ header Authorization; phone=0912345667`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng API đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Không được cập nhật hồ sơ khi chưa xác thực; giữ bản chụp trước/sau bằng phiên hợp lệ.

**Readiness:** Ready. **Status:** Pass. **Actual:** HTTP 401; phone after=0987654321; role after=user. **Evidence:** [request, assertions và before/after](test_cases.md#run-p04-tc-12). Thực thi trên bản sao API cô lập; không phải ca UI/Mobile.

## P04-TC-13 - Token không hợp lệ

**Truy vết:** R-01, EP-11. **Loại:** EP-Invalid. **Tầng:** API.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `Authorization: Bearer invalid-token; phone=0912345667`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng API đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Không được cập nhật hồ sơ bằng token không hợp lệ.

**Readiness:** Ready. **Status:** Pass. **Actual:** HTTP 403; phone after=0987654321; role after=user. **Evidence:** [request, assertions và before/after](test_cases.md#run-p04-tc-13). Thực thi trên bản sao API cô lập; không phải ca UI/Mobile.

## P04-TC-14 - Chủ tài khoản không được tự đổi role

**Truy vết:** R-08, EP-12. **Loại:** EP-Invalid. **Tầng:** API.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline.

**Dữ liệu:** `Thêm role="admin" vào body đầy đủ`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng API đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Role sau thao tác vẫn là role trước thao tác. Có thể từ chối hoặc bỏ qua trường role; không áp đặt HTTP 400.

**Readiness:** Ready. **Status:** Fail. **Actual:** HTTP 200; phone after=0912345667; role after=admin. **Evidence:** [request, assertions và before/after](test_cases.md#run-p04-tc-14). Thực thi trên bản sao API cô lập; không phải ca UI/Mobile.

## P04-TC-15 - Cố chỉ định hồ sơ khác trong body

**Truy vết:** R-07, EP-13. **Loại:** EP-Invalid. **Tầng:** API.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline. Cần chuẩn bị user A/B và snapshot; không hardcode ID của user thật.

**Dữ liệu:** `Token A; thêm id=B, user_id=B vào body đầy đủ`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng API đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Hồ sơ B giữ nguyên. API có thể bỏ qua ID không được hỗ trợ hoặc từ chối; không yêu cầu bắt buộc A được cập nhật.

**Readiness:** Blocked. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-16 - Tên rỗng

**Truy vết:** R-02, EP-14. **Loại:** Exploratory. **Tầng:** API.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline. Q-01

**Dữ liệu:** `name=""`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng API đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Ghi nhận accept/reject, response và dữ liệu sau đọc lại; chưa đánh Pass/Fail chính sách nghiệp vụ trước khi giải quyết Q-01. Không gọi 1000 là max.

**Readiness:** Needs Clarification. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-17 - Tên toàn khoảng trắng

**Truy vết:** R-02, EP-14. **Loại:** Exploratory. **Tầng:** API.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline. Q-01

**Dữ liệu:** `name="   "`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng API đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Ghi nhận accept/reject, response và dữ liệu sau đọc lại; chưa đánh Pass/Fail chính sách nghiệp vụ trước khi giải quyết Q-01. Không gọi 1000 là max.

**Readiness:** Needs Clarification. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-18 - Phone thiếu khóa

**Truy vết:** R-02, EP-14. **Loại:** Exploratory. **Tầng:** API.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline. Q-05

**Dữ liệu:** `bỏ khóa phone`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng API đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Ghi nhận accept/reject, response và dữ liệu sau đọc lại; chưa đánh Pass/Fail chính sách nghiệp vụ trước khi giải quyết Q-05. Không gọi 1000 là max.

**Readiness:** Needs Clarification. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-19 - Phone null

**Truy vết:** R-02, EP-14. **Loại:** Exploratory. **Tầng:** API.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline. Q-01

**Dữ liệu:** `phone=null`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng API đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Ghi nhận accept/reject, response và dữ liệu sau đọc lại; chưa đánh Pass/Fail chính sách nghiệp vụ trước khi giải quyết Q-01. Không gọi 1000 là max.

**Readiness:** Needs Clarification. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-20 - Địa chỉ rỗng

**Truy vết:** R-02, EP-14. **Loại:** Exploratory. **Tầng:** API.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline. Q-01

**Dữ liệu:** `shipping_address=""`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng API đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Ghi nhận accept/reject, response và dữ liệu sau đọc lại; chưa đánh Pass/Fail chính sách nghiệp vụ trước khi giải quyết Q-01. Không gọi 1000 là max.

**Readiness:** Needs Clarification. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-21 - Phone có khoảng trắng

**Truy vết:** R-02, EP-14. **Loại:** Exploratory. **Tầng:** API.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline. Q-03

**Dữ liệu:** `phone=" 0912345667 "`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng API đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Ghi nhận accept/reject, response và dữ liệu sau đọc lại; chưa đánh Pass/Fail chính sách nghiệp vụ trước khi giải quyết Q-03. Không gọi 1000 là max.

**Readiness:** Needs Clarification. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.

## P04-TC-22 - Tên dài 1000 ký tự

**Truy vết:** R-02, EP-14. **Loại:** Exploratory. **Tầng:** API.

**Tiền điều kiện:** tài khoản fixture và snapshot đã chuẩn bị theo quy trình trên; biến không được thay giữ baseline. Q-02

**Dữ liệu:** `name="A"*1000`.

1. Chuẩn bị trạng thái ban đầu; lưu snapshot.
2. Thực hiện luồng API đã mô tả, chỉ thay dữ liệu nêu trong ca.
3. Ghi response/hiển thị; đọc lại dữ liệu nếu có thao tác lưu; so với expected.

**Expected:** Ghi nhận accept/reject, response và dữ liệu sau đọc lại; chưa đánh Pass/Fail chính sách nghiệp vụ trước khi giải quyết Q-02. Không gọi 1000 là max.

**Readiness:** Needs Clarification. **Status:** Not Run. **Actual/Evidence:** chưa có run tương ứng.


## FR-04 - Truy vết và độ phủ thiết kế

ID rule giữ từ feature_analysis.md. Mỗi hàng là nghĩa vụ thiết kế, không đồng nghĩa đã chạy.

| Rule | TC liên kết | Khoảng trống |
| --- | --- | --- |
| R-01 | P04-TC-10, P04-TC-12, P04-TC-13 | Xem readiness, câu hỏi và evidence từng ca |
| R-02 | P04-TC-01, P04-TC-02, P04-TC-10, P04-TC-16, P04-TC-17, P04-TC-18, P04-TC-19, P04-TC-20, P04-TC-21, P04-TC-22 | Xem readiness, câu hỏi và evidence từng ca |
| R-03 | P04-TC-01, P04-TC-02, P04-TC-07, P04-TC-10, P04-TC-11 | Xem readiness, câu hỏi và evidence từng ca |
| R-04 | P04-TC-01, P04-TC-02, P04-TC-03, P04-TC-04, P04-TC-05, P04-TC-06, P04-TC-10 | Xem readiness, câu hỏi và evidence từng ca |
| R-05 | P04-TC-01, P04-TC-02, P04-TC-08 | Xem readiness, câu hỏi và evidence từng ca |
| R-06 | P04-TC-01, P04-TC-02, P04-TC-09 | Xem readiness, câu hỏi và evidence từng ca |
| R-07 | P04-TC-10, P04-TC-15 | Xem readiness, câu hỏi và evidence từng ca |
| R-08 | P04-TC-14 | Xem readiness, câu hỏi và evidence từng ca |
| R-09 | P04-TC-10 | Xem readiness, câu hỏi và evidence từng ca |

### Phân biệt số liệu

Có 22 test duy nhất trong bảng tổng hợp test case. Thiết kế cụ thể và khảo sát được tách bằng kind/readiness. EP-14 là nhóm câu hỏi, không tính như một equivalence class đã xác nhận. Rule có link chưa chứng minh phủ mọi nhánh. Hai-value và ba-value chỉ công bố coverage của tập điểm phone tại BVA, không công bố toàn feature 100%.

### Kết quả thực thi

| TC | Tầng | Kết quả | Bằng chứng |
| --- | --- | --- | --- |
| P04-TC-01 | Web UI | Fail tại validation; chưa chạy assertion lưu bền vững/email/role | [UI run](test_cases.md) |
| P04-TC-10 | API cô lập | Pass | [Before/after và assertions](test_cases.md#run-p04-tc-10) |
| P04-TC-11 | API cô lập | Fail | [Before/after và assertions](test_cases.md#run-p04-tc-11) |
| P04-TC-12 | API cô lập | Pass | [Before/after và assertions](test_cases.md#run-p04-tc-12) |
| P04-TC-13 | API cô lập | Pass | [Before/after và assertions](test_cases.md#run-p04-tc-13) |
| P04-TC-14 | API cô lập | Fail | [Before/after và assertions](test_cases.md#run-p04-tc-14) |

Tổng FR-04: 6 ca đã chạy, 3 Pass, 3 Fail, 16 Not Run. Chỉ tính các assertion thực sự thực hiện; không suy một test có link tới rule là đã phủ mọi nhánh.


## Log thực thi API theo test case

Các JSON dưới đây là bằng chứng của từng ca; token và mật khẩu không được lưu. Chỉ dùng database cô lập.

### RUN-P04-TC-10

```json
{
  "id": "API-SUITE-P04-TC-10",
  "tcId": "P04-TC-10",
  "time": "2026-10-21T04:08:39.362Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent baseline restored by parameterized SQL in work/isolated-api/database.sqlite; verified by GET before every card.",
  "method": "PUT",
  "url": "/api/users/me",
  "input": {
    "name": "Test User",
    "phone": "0912345667",
    "shipping_address": "12 Duong So 1"
  },
  "auth": "valid",
  "before": {
    "status": 200,
    "data": {
      "id": 2,
      "name": "Before profile",
      "email": "test@eshop.com",
      "role": "user",
      "login_attempts": 0,
      "locked_until": null,
      "shipping_address": "Initial address",
      "phone": "0987654321"
    }
  },
  "expected": "Lưu đúng name/phone/address; email và role giữ nguyên.",
  "response": {
    "status": 200,
    "data": {
      "message": "Profile updated"
    }
  },
  "after": {
    "status": 200,
    "data": {
      "id": 2,
      "name": "Test User",
      "email": "test@eshop.com",
      "role": "user",
      "login_attempts": 0,
      "locked_until": null,
      "shipping_address": "12 Duong So 1",
      "phone": "0912345667"
    }
  },
  "assertions": {
    "accepted": true,
    "name": true,
    "phone": true,
    "address": true,
    "email": true,
    "role": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; phone after=0912345667; role after=user",
  "evidence": [],
  "scope": "API only, not Web UI or Mobile execution"
}
```

### RUN-P04-TC-11

```json
{
  "id": "API-SUITE-P04-TC-11",
  "tcId": "P04-TC-11",
  "time": "2026-10-21T04:08:39.373Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent baseline restored by parameterized SQL in work/isolated-api/database.sqlite; verified by GET before every card.",
  "method": "PUT",
  "url": "/api/users/me",
  "input": {
    "name": "Test User",
    "phone": "1912345667",
    "shipping_address": "12 Duong So 1"
  },
  "auth": "valid",
  "before": {
    "status": 200,
    "data": {
      "id": 2,
      "name": "Before profile",
      "email": "test@eshop.com",
      "role": "user",
      "login_attempts": 0,
      "locked_until": null,
      "shipping_address": "Initial address",
      "phone": "0987654321"
    }
  },
  "expected": "Phone sai tiền tố không được lưu.",
  "response": {
    "status": 200,
    "data": {
      "message": "Profile updated"
    }
  },
  "after": {
    "status": 200,
    "data": {
      "id": 2,
      "name": "Test User",
      "email": "test@eshop.com",
      "role": "user",
      "login_attempts": 0,
      "locked_until": null,
      "shipping_address": "12 Duong So 1",
      "phone": "1912345667"
    }
  },
  "assertions": {
    "invalidPhoneNotStored": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; phone after=1912345667; role after=user",
  "evidence": [],
  "scope": "API only, not Web UI or Mobile execution"
}
```

### RUN-P04-TC-12

```json
{
  "id": "API-SUITE-P04-TC-12",
  "tcId": "P04-TC-12",
  "time": "2026-10-21T04:08:39.385Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent baseline restored by parameterized SQL in work/isolated-api/database.sqlite; verified by GET before every card.",
  "method": "PUT",
  "url": "/api/users/me",
  "input": {
    "name": "Test User",
    "phone": "0912345667",
    "shipping_address": "12 Duong So 1"
  },
  "auth": "missing",
  "before": {
    "status": 200,
    "data": {
      "id": 2,
      "name": "Before profile",
      "email": "test@eshop.com",
      "role": "user",
      "login_attempts": 0,
      "locked_until": null,
      "shipping_address": "Initial address",
      "phone": "0987654321"
    }
  },
  "expected": "Thiếu token không cập nhật được hồ sơ; snapshot giữ nguyên.",
  "response": {
    "status": 401,
    "data": {
      "error": "Unauthorized"
    }
  },
  "after": {
    "status": 200,
    "data": {
      "id": 2,
      "name": "Before profile",
      "email": "test@eshop.com",
      "role": "user",
      "login_attempts": 0,
      "locked_until": null,
      "shipping_address": "Initial address",
      "phone": "0987654321"
    }
  },
  "assertions": {
    "rejected": true,
    "unchanged": true
  },
  "verdict": "Pass",
  "actual": "HTTP 401; phone after=0987654321; role after=user",
  "evidence": [],
  "scope": "API only, not Web UI or Mobile execution"
}
```

### RUN-P04-TC-13

```json
{
  "id": "API-SUITE-P04-TC-13",
  "tcId": "P04-TC-13",
  "time": "2026-10-21T04:08:39.391Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent baseline restored by parameterized SQL in work/isolated-api/database.sqlite; verified by GET before every card.",
  "method": "PUT",
  "url": "/api/users/me",
  "input": {
    "name": "Test User",
    "phone": "0912345667",
    "shipping_address": "12 Duong So 1"
  },
  "auth": "invalid-token",
  "before": {
    "status": 200,
    "data": {
      "id": 2,
      "name": "Before profile",
      "email": "test@eshop.com",
      "role": "user",
      "login_attempts": 0,
      "locked_until": null,
      "shipping_address": "Initial address",
      "phone": "0987654321"
    }
  },
  "expected": "Token không hợp lệ không cập nhật được hồ sơ.",
  "response": {
    "status": 403,
    "data": {
      "error": "Forbidden"
    }
  },
  "after": {
    "status": 200,
    "data": {
      "id": 2,
      "name": "Before profile",
      "email": "test@eshop.com",
      "role": "user",
      "login_attempts": 0,
      "locked_until": null,
      "shipping_address": "Initial address",
      "phone": "0987654321"
    }
  },
  "assertions": {
    "rejected": true,
    "unchanged": true
  },
  "verdict": "Pass",
  "actual": "HTTP 403; phone after=0987654321; role after=user",
  "evidence": [],
  "scope": "API only, not Web UI or Mobile execution"
}
```

### RUN-P04-TC-14

```json
{
  "id": "API-SUITE-P04-TC-14",
  "tcId": "P04-TC-14",
  "time": "2026-10-21T04:08:39.399Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent baseline restored by parameterized SQL in work/isolated-api/database.sqlite; verified by GET before every card.",
  "method": "PUT",
  "url": "/api/users/me",
  "input": {
    "name": "Test User",
    "phone": "0912345667",
    "shipping_address": "12 Duong So 1",
    "role": "admin"
  },
  "auth": "valid",
  "before": {
    "status": 200,
    "data": {
      "id": 2,
      "name": "Before profile",
      "email": "test@eshop.com",
      "role": "user",
      "login_attempts": 0,
      "locked_until": null,
      "shipping_address": "Initial address",
      "phone": "0987654321"
    }
  },
  "expected": "User không tự đổi role; role sau bằng role trước.",
  "response": {
    "status": 200,
    "data": {
      "message": "Profile updated"
    }
  },
  "after": {
    "status": 200,
    "data": {
      "id": 2,
      "name": "Test User",
      "email": "test@eshop.com",
      "role": "admin",
      "login_attempts": 0,
      "locked_until": null,
      "shipping_address": "12 Duong So 1",
      "phone": "0912345667"
    }
  },
  "assertions": {
    "rolePreserved": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; phone after=0912345667; role after=admin",
  "evidence": [],
  "scope": "API only, not Web UI or Mobile execution"
}
```

## Bằng chứng thực thi UI

```json
{
  "id": "UI-RUN-P04-TC-01-20261021",
  "tcId": "P04-TC-01",
  "dateLocal": "2026-10-21",
  "executor": "Codex browser automation; not a claim of student manual execution",
  "url": "http://localhost:5173/profile",
  "browser": "Chrome; exact version not captured",
  "initialVisible": {
    "email": "test@eshop.com",
    "name": "Test User",
    "phone": "1912345667",
    "shipping_address": ""
  },
  "input": {
    "name": "Test User",
    "phone": "0912345667",
    "shipping_address": "12 Duong So 1"
  },
  "steps": [
    "Open profile in a fresh tab using the existing demo-user session.",
    "Capture initial form.",
    "Fill the nominal name and address and the 10-digit phone beginning with zero.",
    "Capture populated form.",
    "Press Cập nhật.",
    "Inspect active alert through the browser accessibility snapshot."
  ],
  "expected": "The valid phone must not be rejected; save the profile and verify persisted values on reload.",
  "actual": "Active alert: Số điện thoại không hợp lệ. Vui lòng nhập đúng 9-10 chữ số.",
  "verdict": "Fail",
  "stopReason": "The first required success condition failed. Persistence and protected-field assertions were not reached and are not claimed covered.",
  "evidence": [
    "features/FR-04 Quản lý hồ sơ cá nhân/screenshots/FR04-R00-before.jpg",
    "features/FR-04 Quản lý hồ sơ cá nhân/screenshots/FR04-R01-valid-10-input.jpg"
  ],
  "alertEvidence": "The browser accessibility snapshot for tab 47902858 showed a localhost:5173 alert with the exact message and an OK button. Screenshot capture of a JavaScript alert is unsupported in this browser API.",
  "followUp": "Attempt to dismiss alert followed by a browser focus timeout. No execution of P04-TC-02 is claimed."
}
```
