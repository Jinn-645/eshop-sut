# FR-15 — Bộ test đã khử trùng lặp

Tổng **35 ca**: 24 đã chạy trên API cô lập (10 Pass, 14 Fail), 11 Not Run. [S]/[I]/[A]/[U] theo [feature_analysis](domain_testing.md). [EP](domain_testing.md) và [BVA](boundary_value_analysis.md) cung cấp predicate/coverage.

## Điều kiện và thao tác chung (là phần của từng test card)

F-CREATE: môi trường riêng được cấp theo P15-A-01, C={1,2}, fixture A/B và token Admin hợp lệ; N chưa có trong trạng thái đầu ca. Không có thao tác concurrent. Mỗi ca khởi đầu độc lập, không phụ thuộc ca trước tạo/sửa/xóa. Ở đợt thực thi API, script tạo/reset fixture chỉ trong database cô lập và xác minh C/A/B trước mỗi ca; không sửa database gốc. Các ca cần Web Admin vẫn chờ session và thao tác UI riêng.

F-READ: fixture A/B và C như phân tích đã xác minh ở thời điểm chạy dự kiến; với UI có session Admin được cấp trước. F-UPDATE: F-READ, A/B đúng full snapshot đã nêu trong feature_analysis; lưu snapshot UI và GET trước thao tác. F-DELETE: F-UPDATE, A là fixture có thể xóa trong môi trường tách biệt, đã được xác nhận chính sách liên kết/xóa; hiện chưa có.

N = {"name":"P15 Product N","price":100000,"description":"P15 fixture N","imageUrl":"https://placehold.co/300x300/png?text=P15N","category_id":1}.
A-body = {"name":"P15 Product A","price":100000,"description":"P15 fixture A","imageUrl":"https://placehold.co/300x300/png?text=P15A","category_id":1}.
B id=900002 có {"name":"P15 Product B","price":200000,"description":"P15 fixture B","imageUrl":"https://placehold.co/300x300/png?text=P15B","category_id":2}. A id=900001. Full body luôn giữ trường không sửa như literal này; id nằm trong path, không tự thêm vào JSON body API.

A(n) là chuỗi literal "A" lặp n lần, kiểm đếm trước gửi (ví dụ "A".repeat(255)); n đã là số cụ thể nên không symbolic. ASCII giúp code unit/code point/grapheme thống nhất mà không giả định cách đếm Unicode chung.

Các bước common theo thứ tự:
1. Kiểm precondition của card, membership C bằng GET /api/categories và snapshots qua GET /api/products, GET /api/products/900001, GET /api/products/900002. Nếu fixture sai/vắng thì dừng ca; đợt API dùng fixture riêng được tạo và kiểm tra bởi run_fr15_api_suite.cjs.
2. Chuẩn bị body cụ thể theo card. API gửi JSON, Content-Type: application/json; với mutations kèm Authorization: Bearer token Admin được cấp. Base http://localhost:3000.
3. M-CREATE: POST /api/products; M-UPDATE: PUT /api/products/900001 với full body. Ghi response/status thực tế mà không đặt default kỳ vọng. Đọc GET list/detail sau thao tác; nếu response không cho ID, nhận diện ID mới bằng chênh lệch tập ID trước/sau trong fixture cô lập.
4. M-UI-CREATE: mở http://localhost:5174 bằng session được cấp → tab Sản phẩm → điền form theo card → Lưu sản phẩm → quan sát UI ngay, reload, đối chiếu GET. M-UI-UPDATE: từ snapshot chọn Sửa đúng A → thay field chỉ định → Lưu sản phẩm → so A/B ngay trước reload → reload → so UI và GET. Định danh qua ID của dữ liệu/network, không chỉ tên có thể trùng.
5. Đối chiếu oracle được nêu trong card với nguồn; giữ chứng cứ response/snapshot nếu sau này chạy được phép. Ca invalid chỉ khẳng định không chấp nhận thao tác vi phạm; thiếu chính sách rollback nên quan sát thay đổi state là ghi nhận bổ sung. Không ghi kết quả trước khi chạy.

Readiness: **6 Blocked**, **5 Needs Clarification**, **24 Ready**. 34 ca có dữ liệu concrete (trong đó 4 còn thiếu oracle: 07/08/33/34); 01 ca symbolic (32). Không gọi “34 runnable” vì fixture/oracle còn thiếu. Priority: High cho update isolation/validation/biên; Medium cho read, alternate category và exploratory; đây là đánh giá rủi ro thiết kế, không dựa vào lịch sử bug.

## Nhóm ca cụ thể có oracle nghiệp vụ

### P15-TC-01 — API tạo sản phẩm nominal

- Type: API / Baseline + EP. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Body N nguyên vẹn.
- Actions: M-CREATE: POST /api/products với N; đọc lại bằng GET list và GET ID tìm được.
- Oracle / source: OUT-01: Có sản phẩm mới với name, giá trị price, description, imageUrl, category_id như N (R-01, SRC-01/02). Không cố định status/message/id sinh ra.
- Isolation: Không có điều kiện invalid; các trường còn lại giữ baseline.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-10, P15-EP-15. BVA targets: N/A.
- Rules: P15-R-01, P15-R-05, P15-R-06, P15-R-07, P15-R-08, P15-R-09, P15-R-10; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Pass**.
- Actual: HTTP 200; new products=1; failed assertions=none. [Run evidence](test_cases.md#run-p15-tc-01).

### P15-TC-02 — API đọc danh sách có A và B

- Type: API / Read EP. Priority: Medium.
- Precondition: F-READ; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Fixture A/B như feature_analysis; không query search.
- Actions: GET /api/products; tìm hai object theo id=900001 và 900002; so với snapshots fixture.
- Oracle / source: OUT-02: A/B đều được xem đúng dữ liệu theo fixture (R-02, SRC-01/02). Không yêu cầu thứ tự.
- Isolation: Không có điều kiện invalid; các trường còn lại giữ baseline.
- EP targets: P15-EP-13, P15-EP-16. BVA targets: N/A.
- Rules: P15-R-02; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Pass**.
- Actual: HTTP 200; new products=0; failed assertions=none. [Run evidence](test_cases.md#run-p15-tc-02).

### P15-TC-03 — API đọc chi tiết đúng A

- Type: API / Read EP. Priority: Medium.
- Precondition: F-READ; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Path /api/products/900001.
- Actions: GET chi tiết A; so các trường nghiệp vụ với A và object A trong list.
- Oracle / source: OUT-03: Chi tiết đúng A, name/giá trị price/description/imageUrl/category_id khớp fixture (R-02). Kiểu JSON price chưa có contract, không đặt assertion numeric-vs-string.
- Isolation: Không có điều kiện invalid; các trường còn lại giữ baseline.
- EP targets: P15-EP-13, P15-EP-17. BVA targets: N/A.
- Rules: P15-R-02; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Pass**.
- Actual: HTTP 200; new products=0; failed assertions=none. [Run evidence](test_cases.md#run-p15-tc-03).

### P15-TC-04 — UI thêm sản phẩm nominal

- Type: UI / CRUD EP. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Điền đúng N; category chọn Điện thoại (id=1).
- Actions: M-UI-CREATE: mở tab Sản phẩm, nhập N, bấm Lưu sản phẩm; xem danh sách, reload và GET đối chiếu.
- Oracle / source: OUT-01: Sản phẩm mới đọc lại đúng N; UI xem được tên/giá của bản ghi mới (R-01/02). Không lấy alert là bằng chứng lưu thành công.
- Isolation: Không có điều kiện invalid; các trường còn lại giữ baseline.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-10, P15-EP-15. BVA targets: N/A.
- Rules: P15-R-01, P15-R-05, P15-R-06, P15-R-07, P15-R-08, P15-R-09, P15-R-10; source mappings trong feature_analysis/traceability.
- Readiness: **Blocked** — P15-Q-06: chưa cấp/xác minh fixture và token; dữ liệu là hợp đồng đề xuất, không phải trạng thái quan sát.
- Status: **Not Run**.

### P15-TC-05 — UI sửa A, so B tức thời và sau tải lại

- Type: UI / Update isolation. Priority: High.
- Precondition: F-UPDATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Body A chỉ đổi name thành "P15 Product A edited"; các trường khác giữ nguyên.
- Actions: M-UI-UPDATE: snapshot UI và GET A/B; chọn Sửa đúng dòng A; sửa tên và Lưu; trước reload đối chiếu A/B theo ID; sau reload đối chiếu tiếp; GET A/B và list.
- Oracle / source: OUT-04: A có tên mới; B giữ nguyên toàn bộ trường nghiệp vụ tại từng thời điểm UI và GET. Các trường A không chủ định sửa giữ nguyên (R-03/11). Ghi riêng UI tức thời và dữ liệu đọc lại; một B không chứng minh tất cả sản phẩm khác.
- Isolation: Không có điều kiện invalid; các trường còn lại giữ baseline.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-10, P15-EP-13, P15-EP-18. BVA targets: N/A.
- Rules: P15-R-03, P15-R-11; source mappings trong feature_analysis/traceability.
- Readiness: **Blocked** — P15-Q-06: chưa cấp/xác minh fixture và token; dữ liệu là hợp đồng đề xuất, không phải trạng thái quan sát.
- Status: **Not Run**.

### P15-TC-06 — API PUT A, đối chiếu snapshot A/B

- Type: API / Update isolation. Priority: High.
- Precondition: F-UPDATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Full body A bỏ id, name="P15 Product A edited", price=100000, description="P15 fixture A", imageUrl="https://placehold.co/300x300/png?text=P15A", category_id=1.
- Actions: M-UPDATE: GET snapshot A/B; PUT /api/products/900001 full body; GET A/B và list; mở/reload UI để đối chiếu.
- Oracle / source: OUT-04: A phản ánh tên mới; B giữ nguyên và các trường không sửa của A giữ nguyên (R-03/11). Không suy mọi sản phẩm khác đã được chứng minh.
- Isolation: Không có điều kiện invalid; các trường còn lại giữ baseline.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-10, P15-EP-13, P15-EP-18. BVA targets: N/A.
- Rules: P15-R-03, P15-R-11; source mappings trong feature_analysis/traceability.
- Readiness: **Blocked** — P15-Q-06: chưa cấp/xác minh fixture và token; dữ liệu là hợp đồng đề xuất, không phải trạng thái quan sát.
- Status: **Not Run**.

### P15-TC-09 — API tạo với tên ASCII dài 0

- Type: API / BVA + EP. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N, thay name bằng A(0) = "A" lặp chính xác 0 lần (chuỗi ""); price=100000, category_id=1.
- Actions: M-CREATE: chuẩn bị chuỗi đúng độ dài, kiểm đếm ASCII trước gửi; POST full body; đọc lại list/detail để đối chiếu.
- Oracle / source: OUT-06: Không chấp nhận tạo với tên rỗng (R-05). Không đặt status/message; không chấp nhận tự cắt tên để biến đầu vào invalid thành valid.
- Isolation: Chỉ R-05 sai; giá/danh mục giữ N; n=0 vẫn thỏa n≤255.
- EP targets: P15-EP-02, P15-EP-06, P15-EP-10, P15-EP-20. BVA targets: P15-B-01/n0.
- Rules: P15-R-01, P15-R-05, P15-R-06; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-09).

### P15-TC-10 — API tạo với tên ASCII dài 1

- Type: API / BVA + EP. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N, thay name bằng A(1) = "A" lặp chính xác 1 lần; price=100000, category_id=1.
- Actions: M-CREATE: chuẩn bị chuỗi đúng độ dài, kiểm đếm ASCII trước gửi; POST full body; đọc lại list/detail để đối chiếu.
- Oracle / source: OUT-01: Dữ liệu tên thỏa R-05/06, được tạo theo R-01 cùng các trường nominal; đọc lại tên đủ 1 ký tự, không cắt/đổi chuỗi.
- Isolation: Mọi constraint được xác định đều thỏa; giữ các biến khác nominal.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-10, P15-EP-15. BVA targets: P15-B-01/n1.
- Rules: P15-R-01, P15-R-05, P15-R-06; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Pass**.
- Actual: HTTP 200; new products=1; failed assertions=none. [Run evidence](test_cases.md#run-p15-tc-10).

### P15-TC-11 — API tạo với tên ASCII dài 2

- Type: API / BVA + EP. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N, thay name bằng A(2) = "A" lặp chính xác 2 lần; price=100000, category_id=1.
- Actions: M-CREATE: chuẩn bị chuỗi đúng độ dài, kiểm đếm ASCII trước gửi; POST full body; đọc lại list/detail để đối chiếu.
- Oracle / source: OUT-01: Dữ liệu tên thỏa R-05/06, được tạo theo R-01 cùng các trường nominal; đọc lại tên đủ 2 ký tự, không cắt/đổi chuỗi.
- Isolation: Mọi constraint được xác định đều thỏa; giữ các biến khác nominal.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-10, P15-EP-15. BVA targets: P15-B-01/n2.
- Rules: P15-R-01, P15-R-05, P15-R-06; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Pass**.
- Actual: HTTP 200; new products=1; failed assertions=none. [Run evidence](test_cases.md#run-p15-tc-11).

### P15-TC-12 — API tạo với tên ASCII dài 253

- Type: API / EP supplemental. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N, thay name bằng A(253) = "A" lặp chính xác 253 lần; price=100000, category_id=1.
- Actions: M-CREATE: chuẩn bị chuỗi đúng độ dài, kiểm đếm ASCII trước gửi; POST full body; đọc lại list/detail để đối chiếu.
- Oracle / source: OUT-01: Dữ liệu tên thỏa R-05/06, được tạo theo R-01 cùng các trường nominal; đọc lại tên đủ 253 ký tự, không cắt/đổi chuỗi.
- Isolation: Mọi constraint được xác định đều thỏa; giữ các biến khác nominal.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-10, P15-EP-15. BVA targets: N/A.
- Rules: P15-R-01, P15-R-05, P15-R-06; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Pass**.
- Actual: HTTP 200; new products=1; failed assertions=none. [Run evidence](test_cases.md#run-p15-tc-12).

### P15-TC-13 — API tạo với tên ASCII dài 254

- Type: API / BVA + EP. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N, thay name bằng A(254) = "A" lặp chính xác 254 lần; price=100000, category_id=1.
- Actions: M-CREATE: chuẩn bị chuỗi đúng độ dài, kiểm đếm ASCII trước gửi; POST full body; đọc lại list/detail để đối chiếu.
- Oracle / source: OUT-01: Dữ liệu tên thỏa R-05/06, được tạo theo R-01 cùng các trường nominal; đọc lại tên đủ 254 ký tự, không cắt/đổi chuỗi.
- Isolation: Mọi constraint được xác định đều thỏa; giữ các biến khác nominal.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-10, P15-EP-15. BVA targets: P15-B-02/n254.
- Rules: P15-R-01, P15-R-05, P15-R-06; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Pass**.
- Actual: HTTP 200; new products=1; failed assertions=none. [Run evidence](test_cases.md#run-p15-tc-13).

### P15-TC-14 — API tạo với tên ASCII dài 255

- Type: API / BVA + EP. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N, thay name bằng A(255) = "A" lặp chính xác 255 lần; price=100000, category_id=1.
- Actions: M-CREATE: chuẩn bị chuỗi đúng độ dài, kiểm đếm ASCII trước gửi; POST full body; đọc lại list/detail để đối chiếu.
- Oracle / source: OUT-01: Dữ liệu tên thỏa R-05/06, được tạo theo R-01 cùng các trường nominal; đọc lại tên đủ 255 ký tự, không cắt/đổi chuỗi.
- Isolation: Mọi constraint được xác định đều thỏa; giữ các biến khác nominal.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-10, P15-EP-15. BVA targets: P15-B-02/n255.
- Rules: P15-R-01, P15-R-05, P15-R-06; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Pass**.
- Actual: HTTP 200; new products=1; failed assertions=none. [Run evidence](test_cases.md#run-p15-tc-14).

### P15-TC-15 — API tạo với tên ASCII dài 256

- Type: API / BVA + EP. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N, thay name bằng A(256) = "A" lặp chính xác 256 lần; price=100000, category_id=1.
- Actions: M-CREATE: chuẩn bị chuỗi đúng độ dài, kiểm đếm ASCII trước gửi; POST full body; đọc lại list/detail để đối chiếu.
- Oracle / source: OUT-06: Không chấp nhận tạo với tên vượt 255 (R-06). Không đặt status/message; không chấp nhận tự cắt tên để biến đầu vào invalid thành valid.
- Isolation: Chỉ R-06 sai; giá/danh mục giữ N; tên vẫn không rỗng.
- EP targets: P15-EP-03, P15-EP-06, P15-EP-10, P15-EP-20. BVA targets: P15-B-02/n256.
- Rules: P15-R-01, P15-R-05, P15-R-06; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-15).

### P15-TC-16 — API tạo với tên ASCII dài 257

- Type: API / BVA + EP. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N, thay name bằng A(257) = "A" lặp chính xác 257 lần; price=100000, category_id=1.
- Actions: M-CREATE: chuẩn bị chuỗi đúng độ dài, kiểm đếm ASCII trước gửi; POST full body; đọc lại list/detail để đối chiếu.
- Oracle / source: OUT-06: Không chấp nhận tạo với tên vượt 255 (R-06). Không đặt status/message; không chấp nhận tự cắt tên để biến đầu vào invalid thành valid.
- Isolation: Chỉ R-06 sai; giá/danh mục giữ N; tên vẫn không rỗng.
- EP targets: P15-EP-03, P15-EP-06, P15-EP-10, P15-EP-20. BVA targets: P15-B-02/n257.
- Rules: P15-R-01, P15-R-05, P15-R-06; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-16).

### P15-TC-17 — API tạo thiếu key name

- Type: API / EP invalid. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Body N bỏ hẳn key name; không gửi null hay empty.
- Actions: M-CREATE với JSON đã bỏ key name.
- Oracle / source: OUT-06: Không chấp nhận tạo khi thiếu tên (R-05); không đặt status/message.
- Isolation: Chỉ required-name sai; max-length không đánh giá khi key thiếu.
- EP targets: P15-EP-04, P15-EP-06, P15-EP-10, P15-EP-20. BVA targets: N/A.
- Rules: P15-R-05; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-17).

### P15-TC-18 — API tạo price=-1

- Type: API / EP invalid integer probe. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N với price là JSON number -1.
- Actions: M-CREATE: POST body theo dữ liệu; đối chiếu phản hồi và đọc lại.
- Oracle / source: OUT-06: Không chấp nhận giá không dương (R-08). Không đặt lỗi mặc định.
- Isolation: Chỉ R-08 sai; key price vẫn có, name/category đúng.
- EP targets: P15-EP-01, P15-EP-08, P15-EP-10, P15-EP-20. BVA targets: N/A.
- Rules: P15-R-01, P15-R-07, P15-R-08; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-18).

### P15-TC-19 — API tạo price=0

- Type: API / EP invalid integer probe. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N với price là JSON number 0.
- Actions: M-CREATE: POST body theo dữ liệu; đối chiếu phản hồi và đọc lại.
- Oracle / source: OUT-06: Không chấp nhận giá không dương (R-08). Không đặt lỗi mặc định.
- Isolation: Chỉ R-08 sai; key price vẫn có, name/category đúng.
- EP targets: P15-EP-01, P15-EP-07, P15-EP-10, P15-EP-20. BVA targets: P15-B-03/zero.
- Rules: P15-R-01, P15-R-07, P15-R-08; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-19).

### P15-TC-20 — API tạo price=1

- Type: API / EP valid integer probe. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N với price là JSON number 1.
- Actions: M-CREATE: POST body theo dữ liệu; đối chiếu phản hồi và đọc lại.
- Oracle / source: OUT-01: Giá 1 hữu hạn và >0, thỏa R-08; tạo theo R-01, đọc lại giá trị 1. Không suy 1 là giá dương nhỏ nhất.
- Isolation: Tất cả constraint đã nêu thỏa; mẫu nguyên, không tuyên bố BVA đầy đủ.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-10, P15-EP-15. BVA targets: N/A.
- Rules: P15-R-01, P15-R-07, P15-R-08; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Pass**.
- Actual: HTTP 200; new products=1; failed assertions=none. [Run evidence](test_cases.md#run-p15-tc-20).

### P15-TC-21 — API tạo thiếu key price

- Type: API / EP invalid. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N bỏ hẳn price.
- Actions: M-CREATE với JSON thiếu price.
- Oracle / source: OUT-06: Không chấp nhận tạo thiếu giá (R-07).
- Isolation: Required-price sai; positivity N/A khi thiếu, không coi là hai lỗi độc lập.
- EP targets: P15-EP-01, P15-EP-09, P15-EP-10, P15-EP-20. BVA targets: N/A.
- Rules: P15-R-07; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-21).

### P15-TC-22 — API tạo thiếu category_id

- Type: API / EP invalid. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N bỏ hẳn category_id.
- Actions: M-CREATE với JSON thiếu category_id.
- Oracle / source: OUT-06: Không chấp nhận tạo thiếu danh mục (R-09). Không kỳ vọng fallback mặc định.
- Isolation: Required-category sai; membership N/A khi thiếu.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-12, P15-EP-20. BVA targets: N/A.
- Rules: P15-R-09; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-22).

### P15-TC-23 — API tạo với danh mục ngoài C

- Type: API / EP invalid. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N thay category_id=999999; bắt buộc đã xác minh 999999∉C.
- Actions: Đọc C trước; nếu 999999 hiện có thì dừng ca, ghi fixture không đáp ứng; nếu vắng, M-CREATE.
- Oracle / source: OUT-06: Không chấp nhận category không thuộc danh sách có sẵn (R-10). Không dùng 999999 vì cho rằng ID lớn tự động invalid.
- Isolation: Chỉ membership R-10 sai; category có mặt.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-11, P15-EP-20. BVA targets: N/A.
- Rules: P15-R-10; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-23).

### P15-TC-24 — API tạo với danh mục thứ hai có sẵn

- Type: API / EP valid membership. Priority: Medium.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N thay category_id=2 (Laptop), đã xác minh 2∈C.
- Actions: M-CREATE rồi đối chiếu category_id và tên danh mục qua C.
- Oracle / source: OUT-01: Tạo được với category=2, lưu đúng lựa chọn (R-01/09/10), tránh chỉ thử giá trị mặc định.
- Isolation: Không có điều kiện invalid; các trường còn lại giữ baseline.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-10, P15-EP-15. BVA targets: N/A.
- Rules: P15-R-01, P15-R-09, P15-R-10; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Pass**.
- Actual: HTTP 200; new products=1; failed assertions=none. [Run evidence](test_cases.md#run-p15-tc-24).

### P15-TC-25 — API sửa A với tên rỗng

- Type: API / EP invalid update. Priority: High.
- Precondition: F-UPDATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Full body A bỏ id, name="".
- Actions: M-UPDATE: snapshot A/B; PUT full body A chỉ đổi name rỗng; đọc lại để quan sát.
- Oracle / source: OUT-06: Không chấp nhận cập nhật tên rỗng (R-05). Không đặt rollback/status mặc định; ghi nhận mọi thay đổi ngoài ý muốn riêng.
- Isolation: Chỉ R-05 sai; các trường khác nguyên A.
- EP targets: P15-EP-02, P15-EP-06, P15-EP-10, P15-EP-13, P15-EP-20. BVA targets: P15-B-01/n0.
- Rules: P15-R-03, P15-R-05; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=0; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-25).

### P15-TC-26 — API sửa A với tên dài 256

- Type: API / BVA + EP invalid update. Priority: High.
- Precondition: F-UPDATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Full body A bỏ id; name=A(256); còn lại giữ nguyên.
- Actions: M-UPDATE, kiểm length trước PUT; đọc lại A/B.
- Oracle / source: OUT-06: Không chấp nhận cập nhật tên quá 255 (R-06), không chấp nhận cắt tự động.
- Isolation: Chỉ R-06 sai; name không rỗng, giá/category nominal.
- EP targets: P15-EP-03, P15-EP-06, P15-EP-10, P15-EP-13, P15-EP-20. BVA targets: P15-B-02/n256.
- Rules: P15-R-03, P15-R-06; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=0; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-26).

### P15-TC-27 — API sửa A với price=0

- Type: API / EP invalid update. Priority: High.
- Precondition: F-UPDATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Full body A bỏ id, price=0.
- Actions: M-UPDATE với body chỉ đổi price thành 0.
- Oracle / source: OUT-06: Không chấp nhận sửa giá thành 0 (R-08).
- Isolation: Chỉ R-08 sai, key price vẫn có.
- EP targets: P15-EP-01, P15-EP-07, P15-EP-10, P15-EP-13, P15-EP-20. BVA targets: P15-B-03/zero.
- Rules: P15-R-03, P15-R-08; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=0; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-27).

### P15-TC-28 — API sửa A thiếu key price

- Type: API / EP invalid update. Priority: High.
- Precondition: F-UPDATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Body A bỏ id và bỏ price, giữ nguyên các trường còn lại.
- Actions: M-UPDATE PUT /api/products/900001 với body thiếu price; đọc lại A/B.
- Oracle / source: OUT-06: Với full-form update được xét, giá bắt buộc theo R-07; không tự coi thiếu key là PATCH giữ giá cũ. Nếu contract PUT cho phép partial thì phải làm rõ trước đổi expected.
- Isolation: Required-price sai; positivity N/A.
- EP targets: P15-EP-01, P15-EP-09, P15-EP-10, P15-EP-13, P15-EP-20. BVA targets: N/A.
- Rules: P15-R-03, P15-R-07; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=0; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-28).

### P15-TC-29 — API sửa A sang danh mục ngoài C

- Type: API / EP invalid update. Priority: High.
- Precondition: F-UPDATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Full body A bỏ id; category_id=999999 đã xác minh ngoài C.
- Actions: Kiểm C; M-UPDATE với category_id mới; đọc lại A/B.
- Oracle / source: OUT-06: Không chấp nhận cập nhật danh mục ngoài danh sách có sẵn (R-10).
- Isolation: Chỉ R-10 sai; category có key.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-11, P15-EP-13, P15-EP-20. BVA targets: N/A.
- Rules: P15-R-03, P15-R-10; source mappings trong feature_analysis/traceability.
- Readiness: **Ready** — fixture A/B/C và JWT Admin đã được chuẩn bị, xác minh trên bản sao API cô lập.
- Status: **Fail**.
- Actual: HTTP 200; new products=0; failed assertions=notAccepted,violationNotPersisted. [Run evidence](test_cases.md#run-p15-tc-29).

### P15-TC-30 — UI thêm với tên rỗng

- Type: UI / EP invalid. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Điền N, xóa sạch name thành ""; giữ price=100000 và chọn Điện thoại.
- Actions: M-UI-CREATE; bấm Lưu sản phẩm, quan sát validation và danh sách đọc lại.
- Oracle / source: OUT-06: Không chấp nhận tạo tên rỗng (R-05). Browser chặn hay backend chặn đều là điểm quan sát của UI; không suy rằng API cũng chặn.
- Isolation: Chỉ R-05 sai; những trường còn lại cụ thể theo N.
- EP targets: P15-EP-02, P15-EP-06, P15-EP-10, P15-EP-20. BVA targets: P15-B-01/n0.
- Rules: P15-R-05; source mappings trong feature_analysis/traceability.
- Readiness: **Blocked** — P15-Q-06: chưa cấp/xác minh fixture và token; dữ liệu là hợp đồng đề xuất, không phải trạng thái quan sát.
- Status: **Not Run**.

### P15-TC-31 — UI thêm với giá bằng 0

- Type: UI / EP invalid. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Điền N, nhập giá 0, giữ category=1.
- Actions: M-UI-CREATE; bấm Lưu, ghi validation và đối chiếu danh sách.
- Oracle / source: OUT-06: Không chấp nhận tạo giá 0 (R-08), bất kể HTML input cho nhập được 0 hay không. Không yêu cầu thông báo cụ thể.
- Isolation: Chỉ R-08 sai; name và category hợp lệ.
- EP targets: P15-EP-01, P15-EP-07, P15-EP-10, P15-EP-20. BVA targets: P15-B-03/zero.
- Rules: P15-R-08; source mappings trong feature_analysis/traceability.
- Readiness: **Blocked** — P15-Q-06: chưa cấp/xác minh fixture và token; dữ liệu là hợp đồng đề xuất, không phải trạng thái quan sát.
- Status: **Not Run**.

### P15-TC-35 — API sửa A với tên dài đúng 255

- Type: API / BVA valid update. Priority: High.
- Precondition: F-UPDATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Full body A bỏ id; name=A(255), các trường còn lại nguyên A.
- Actions: M-UPDATE: snapshot A/B; PUT full body; GET A/B, reload UI để so.
- Oracle / source: OUT-04: Chấp nhận tên dài đúng 255 (R-06); A lưu đủ 255 ký tự, B giữ nguyên (R-03/11).
- Isolation: Không có điều kiện invalid; các trường còn lại giữ baseline.
- EP targets: P15-EP-01, P15-EP-06, P15-EP-10, P15-EP-13, P15-EP-18. BVA targets: P15-B-02/n255.
- Rules: P15-R-03, P15-R-06, P15-R-11; source mappings trong feature_analysis/traceability.
- Readiness: **Blocked** — P15-Q-06: chưa cấp/xác minh fixture và token; dữ liệu là hợp đồng đề xuất, không phải trạng thái quan sát.
- Status: **Not Run**.

## Nhóm unresolved / conditional — chưa đủ oracle hoặc dữ liệu

### P15-TC-07 — UI xóa A — chờ contract hậu xóa

- Type: UI / Delete conditional. Priority: High.
- Precondition: F-DELETE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: Chọn Xóa dòng id=900001; B là witness phụ.
- Actions: Snapshot A/B; mở tab Sản phẩm; chọn Xóa đúng A; ghi mọi phản hồi; reload và GET A/list để thu hậu trạng thái khi được phép chạy.
- Oracle / source: R-04 bảo đảm khả năng xóa. [U] Chưa có nguồn quy định A phải mất khỏi GET/list hay trạng thái soft-delete nào; chưa đủ oracle để kết luận pass. B snapshot chỉ là quan sát bổ sung, không tự nâng thành rule delete isolation.
- Isolation: Không có điều kiện invalid; các trường còn lại giữ baseline.
- EP targets: P15-EP-13, P15-EP-19. BVA targets: N/A.
- Rules: P15-R-04; source mappings trong feature_analysis/traceability.
- Readiness: **Needs Clarification** — P15-Q-04: thiếu observable hậu xóa và chính sách; Q-06: fixture/token chưa xác minh. Chỉ planned flow, không khẳng định soft/hard delete.
- Status: **Not Run**.

### P15-TC-08 — API DELETE A — chờ contract hậu xóa

- Type: API / Delete conditional. Priority: High.
- Precondition: F-DELETE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: DELETE /api/products/900001, không body.
- Actions: Snapshot A/list; gửi DELETE đúng ID; GET A/list và đối chiếu UI sau reload.
- Oracle / source: R-04: thao tác xóa phải có khả năng thực hiện; [U] loại bỏ quan sát được, thời điểm và status chi tiết cần Q-04. SQL DELETE ở code chỉ [I], không dùng làm expected hard-delete.
- Isolation: Không có điều kiện invalid; các trường còn lại giữ baseline.
- EP targets: P15-EP-13, P15-EP-19. BVA targets: N/A.
- Rules: P15-R-04; source mappings trong feature_analysis/traceability.
- Readiness: **Needs Clarification** — P15-Q-04: thiếu observable hậu xóa và chính sách; Q-06: fixture/token chưa xác minh. Chỉ planned flow, không khẳng định soft/hard delete.
- Status: **Not Run**.

### P15-TC-32 — Giá sát 0 — chờ resolution và epsilon

- Type: API / BVA symbolic. Priority: High.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N thay price=-ε và +ε, ε>0 chưa xác định; price=0 đã có TC-19.
- Actions: Sau khi có Q-01 mới chọn số literal có thể biểu diễn và tách hai lượt POST theo M-CREATE; hiện chưa có thao tác runnable.
- Oracle / source: Predicate R-08: -ε không dương, +ε dương nếu hữu hạn; acceptance tổng thể còn tùy representation đã xác nhận. Không coi epsilon là nearest neighbor của real liên tục.
- Isolation: Dự kiến chỉ đổi price; chưa chứng minh representation/setup.
- EP targets: P15-EP-06, P15-EP-08. BVA targets: P15-B-03/negative-epsilon, P15-B-03/positive-epsilon.
- Rules: P15-R-08; source mappings trong feature_analysis/traceability.
- Readiness: **Needs Clarification** — P15-Q-01: symbolic, thiếu precision/bước/kiểu; không tính concrete boundary coverage.
- Status: **Not Run**.

## Nhóm exploratory — không dùng như kết quả conformant/nonconformant

### P15-TC-33 — Thăm dò tên chỉ chứa ba space

- Type: API / Exploratory. Priority: Medium.
- Precondition: F-CREATE; áp dụng các điều kiện và bước chung ở đầu file.
- Data: N với name="   " (ba ký tự U+0020), không trim trong dữ liệu thiết kế.
- Actions: M-CREATE, ghi nguyên response và tên đọc lại nếu có; không đưa payload bảo mật.
- Oracle / source: [U] R-05 không định nghĩa whitespace-only/trim. Thu quan sát để hỏi Q-02; không gán pass/fail kỳ vọng chấp nhận hay từ chối.
- Isolation: Mục tiêu unknown whitespace; không cố ý thêm vi phạm khác.
- EP targets: P15-EP-05. BVA targets: N/A.
- Rules: P15-R-05, P15-R-06; source mappings trong feature_analysis/traceability.
- Readiness: **Needs Clarification** — P15-Q-02: thiếu oracle whitespace. Không phân loại invalid chỉ vì nhìn giống rỗng.
- Status: **Not Run**.

### P15-TC-34 — Thăm dò GET sản phẩm không tồn tại

- Type: API / Exploratory state. Priority: Medium.
- Precondition: F-READ + fixture ID 999998 vắng; áp dụng các điều kiện và bước chung ở đầu file.
- Data: GET /api/products/999998; phải xác minh ID này không có trước đó.
- Actions: GET list xác minh fixture vắng; GET /api/products/999998; ghi status/body, không PUT/DELETE ID vắng trong ca này.
- Oracle / source: [U] R-02 không định nghĩa response cho ID vắng; code trả {} chỉ [I], không biến thành expected 200 hay 404. Chưa có oracle pass/fail (Q-05).
- Isolation: Chỉ nhánh target absent; body không áp dụng.
- EP targets: P15-EP-14. BVA targets: N/A.
- Rules: P15-R-02; source mappings trong feature_analysis/traceability.
- Readiness: **Needs Clarification** — P15-Q-05: contract not-found chưa xác định; fixture cũng chưa xác minh.
- Status: **Not Run**.

## Khử trùng lặp và phần chưa thiết kế

Một ca có thể phủ EP và BVA đồng thời: TC-09/15/19 không nhân bản thành EP riêng. POST và PUT giữ ca riêng vì operation/state khác; UI giữ riêng vì quan sát và đường validation khác API. TC-05 quan sát tức thời và sau reload trong cùng ca, không tạo hai ca trùng input.

Chưa thiết kế đủ update mọi endpoint tên, missing name/category trên PUT, missing price qua UI, all-other-products snapshot, invalid type/null/non-finite serialization, Unicode, round-trip precision, upper price, absent PUT/DELETE, duplicate names và tác động xóa tới liên kết. Không tự gán requirement cho duplicate/description/imageUrl hoặc thử payload tấn công. Danh sách gap không được tính như test đã thiết kế.

Executed: 24/35; Pass: 10; Fail: 14; Not Run: 11. Các ca có bước UI/reload không được tính là đã chạy chỉ vì đã kiểm tra API.


## FR-15 — Traceability và coverage

Nguồn → rule xem [feature_analysis](domain_testing.md); EP/domain xem [domain_testing](domain_testing.md); tập endpoint xem [BVA](boundary_value_analysis.md). TC chi tiết trong [test_cases](test_cases.md); [bảng tổng hợp test case](test_cases.md) là registry cho main tổng hợp.

Scope version: FR-15 / revision SUT 85af3ba875c88283615e22cb108f13e2fccaf0e9, thiết kế ngày 2026-10-21. Không có execution evidence. Tên nguồn snapshot do main tạo, không liên kết đường dẫn máy ngoài submission.

### Rule → EP/Boundary → TC

| Rule | Nguồn specification | EP / Boundary | TC | Gap |
| --- | --- | --- | --- | --- |
| P15-R-01 | P15-SRC-01 FR-15; SRC-02 §3.3 | EP-01/06/10/15 | P15-TC-01, P15-TC-04, P15-TC-09, P15-TC-10, P15-TC-11, P15-TC-12, P15-TC-13, P15-TC-14, P15-TC-15, P15-TC-16, P15-TC-18, P15-TC-19, P15-TC-20, P15-TC-24 | Fixture/token Q-06; không đặt response status |
| P15-R-02 | P15-SRC-01 FR-15; SRC-02 §3.1/3.2 | EP-13/16/17; EP-14 unknown | P15-TC-02, P15-TC-03, P15-TC-34 | GET vắng Q-05; sort/schema chưa quy định |
| P15-R-03 | P15-SRC-01 FR-15; SRC-02 §3.3 | EP-13/18; B-02/n255,n256 | P15-TC-05, P15-TC-06, P15-TC-25, P15-TC-26, P15-TC-27, P15-TC-28, P15-TC-29, P15-TC-35 | PUT full form; chưa thử tất cả giá trị tên trên PUT |
| P15-R-04 | P15-SRC-01 FR-15; SRC-02 §3.3 | EP-13/19 (oracle unknown) | P15-TC-07, P15-TC-08 | Q-04: chưa có expected observable removal; không tính full coverage |
| P15-R-05 | P15-SRC-01 FR-15 | EP-01/02/04; B-01 | P15-TC-01, P15-TC-04, P15-TC-09, P15-TC-10, P15-TC-11, P15-TC-12, P15-TC-13, P15-TC-14, P15-TC-15, P15-TC-16, P15-TC-17, P15-TC-25, P15-TC-30, P15-TC-33 | Whitespace/null/Unicode Q-02; missing name PUT còn gap |
| P15-R-06 | P15-SRC-01 FR-15 | EP-01/03; B-02 | P15-TC-01, P15-TC-04, P15-TC-09, P15-TC-10, P15-TC-11, P15-TC-12, P15-TC-13, P15-TC-14, P15-TC-15, P15-TC-16, P15-TC-26, P15-TC-33, P15-TC-35 | Tên ASCII; khác cách đếm Unicode chưa xác nhận |
| P15-R-07 | P15-SRC-01 FR-15 | EP-09 | P15-TC-01, P15-TC-04, P15-TC-18, P15-TC-19, P15-TC-20, P15-TC-21, P15-TC-28 | Missing key ở POST/PUT; null/empty-string price chưa phân loại |
| P15-R-08 | P15-SRC-01 FR-15 + SRC-06 | EP-06/07/08; B-03/zero | P15-TC-01, P15-TC-04, P15-TC-18, P15-TC-19, P15-TC-20, P15-TC-27, P15-TC-31, P15-TC-32 | Neighbors symbolic Q-01; giá max Unknown; finite serialization chưa thiết kế |
| P15-R-09 | P15-SRC-01 FR-15 | EP-12 | P15-TC-01, P15-TC-04, P15-TC-22, P15-TC-24 | Missing category trên PUT/UI chưa được chọn |
| P15-R-10 | P15-SRC-01 FR-15 | EP-10/11 | P15-TC-01, P15-TC-04, P15-TC-23, P15-TC-24, P15-TC-29 | Membership phụ thuộc C thực tế; không numeric boundary |
| P15-R-11 | P15-SRC-01 FR-15 | EP-18; A/B snapshots | P15-TC-05, P15-TC-06, P15-TC-35 | Chỉ witness B; chưa snapshot tất cả sản phẩm khác; chưa concurrent |

### EP → TC registry

Dữ liệu “concrete” nghĩa literal/chuỗi sinh xác định; không chứng minh fixture hiện tồn tại, không đồng nghĩa Ready. EP input/output có denominator riêng, không cộng chồng để tuyên bố đầy đủ.

| Partition | TC cụ thể liên kết | Planned symbolic | Trạng thái oracle |
| --- | --- | --- | --- |
| P15-EP-01 | P15-TC-01, P15-TC-04, P15-TC-05, P15-TC-06, P15-TC-10, P15-TC-11, P15-TC-12, P15-TC-13, P15-TC-14, P15-TC-18, P15-TC-19, P15-TC-20, P15-TC-21, P15-TC-22, P15-TC-23, P15-TC-24, P15-TC-27, P15-TC-28, P15-TC-29, P15-TC-31, P15-TC-35 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-02 | P15-TC-09, P15-TC-25, P15-TC-30 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-03 | P15-TC-15, P15-TC-16, P15-TC-26 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-04 | P15-TC-17 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-05 | P15-TC-33 | — | [U] Thiếu policy/oracle, không tính known-EP coverage |
| P15-EP-06 | P15-TC-01, P15-TC-04, P15-TC-05, P15-TC-06, P15-TC-09, P15-TC-10, P15-TC-11, P15-TC-12, P15-TC-13, P15-TC-14, P15-TC-15, P15-TC-16, P15-TC-17, P15-TC-20, P15-TC-22, P15-TC-23, P15-TC-24, P15-TC-25, P15-TC-26, P15-TC-29, P15-TC-30, P15-TC-35 | P15-TC-32 | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-07 | P15-TC-19, P15-TC-27, P15-TC-31 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-08 | P15-TC-18 | P15-TC-32 | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-09 | P15-TC-21, P15-TC-28 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-10 | P15-TC-01, P15-TC-04, P15-TC-05, P15-TC-06, P15-TC-09, P15-TC-10, P15-TC-11, P15-TC-12, P15-TC-13, P15-TC-14, P15-TC-15, P15-TC-16, P15-TC-17, P15-TC-18, P15-TC-19, P15-TC-20, P15-TC-21, P15-TC-24, P15-TC-25, P15-TC-26, P15-TC-27, P15-TC-28, P15-TC-30, P15-TC-31, P15-TC-35 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-11 | P15-TC-23, P15-TC-29 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-12 | P15-TC-22 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-13 | P15-TC-02, P15-TC-03, P15-TC-05, P15-TC-06, P15-TC-07, P15-TC-08, P15-TC-25, P15-TC-26, P15-TC-27, P15-TC-28, P15-TC-29, P15-TC-35 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-14 | P15-TC-34 | — | [U] Thiếu policy/oracle, không tính known-EP coverage |
| P15-EP-15 | P15-TC-01, P15-TC-04, P15-TC-10, P15-TC-11, P15-TC-12, P15-TC-13, P15-TC-14, P15-TC-20, P15-TC-24 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-16 | P15-TC-02 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-17 | P15-TC-03 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-18 | P15-TC-05, P15-TC-06, P15-TC-35 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |
| P15-EP-19 | P15-TC-07, P15-TC-08 | — | [U] Thiếu policy/oracle, không tính known-EP coverage |
| P15-EP-20 | P15-TC-09, P15-TC-15, P15-TC-16, P15-TC-17, P15-TC-18, P15-TC-19, P15-TC-21, P15-TC-22, P15-TC-23, P15-TC-25, P15-TC-26, P15-TC-27, P15-TC-28, P15-TC-29, P15-TC-30, P15-TC-31 | — | [S] Có predicate/expected tối thiểu; fixture chưa xác minh |

### Boundary item → TC

| Item bắt buộc đã chọn | TC có dữ liệu concrete | Planned |
| --- | --- | --- |
| P15-B-01/n0 | P15-TC-09, P15-TC-25, P15-TC-30 | — |
| P15-B-01/n1 | P15-TC-10 | — |
| P15-B-01/n2 | P15-TC-11 | — |
| P15-B-02/n254 | P15-TC-13 | — |
| P15-B-02/n255 | P15-TC-14, P15-TC-35 | — |
| P15-B-02/n256 | P15-TC-15, P15-TC-26 | — |
| P15-B-02/n257 | P15-TC-16 | — |
| P15-B-03/zero | P15-TC-19, P15-TC-27, P15-TC-31 | — |
| P15-B-03/negative-epsilon | — | P15-TC-32 |
| P15-B-03/positive-epsilon | — | P15-TC-32 |

Tên 253 (TC-12) supplemental, không tự thêm nghĩa vụ boundary. Tên nominal 13 (TC-01) phục vụ Normal/Robust. TC-35 kiểm PUT ở 255; không thay thế POST boundary mapping. Length=-1 ngoài miền biểu diễn được, Not Feasible, giữ ghi chú trong BVA thay vì tạo runnable TC giả.

### Số đếm kiểm được

| Chỉ số | Tử số / mẫu số, tập đếm | Diễn giải / giới hạn |
| --- | --- | --- |
| Test records | 35 IDs P15-TC-01..35, không trùng | 24 Executed: 10 Pass, 14 Fail; 11 Not Run |
| Readiness | Blocked 6/35; Needs Clarification 5/35; Ready 24/35 | Needs Clarification={07,08,32,33,34}; Blocked={04,05,06,30,31,35} |
| Dữ liệu | 34/35 literal hoặc A(n) cụ thể; 1/35 symbolic (32) | Trong 34 concrete, {07,08,33,34} thiếu oracle; 24 concrete đã có run; 6 concrete còn bước UI |
| Rule linked | 11/11 R-01..11 có test liên kết | R-04 chỉ conditional; liên kết không chứng minh đầy đủ mọi nhánh |
| Rule có concrete data + oracle tối thiểu | 10/11, loại R-04 | Các rule còn nhánh gap; không gọi 10/11 đã execute |
| Known input EP, thiết kế theo fixture đề xuất | 12/12: EP-01..04,06..13 | C membership/existence cần xác minh; fixture C={1,2}, A/B đã xác minh ở 24 ca API; output cần tách kết quả Pass/Fail |
| Unknown input EP | EP-05,14 có exploratory concrete | Không tính vào 12 known; universe mở rộng null/type chưa phân tích nên tổng EP mọi input Unknown |
| Known output EP, thiết kế | 5/5: EP-15,16,17,18,20 | EP-19 chưa có oracle, không báo 6/6 |
| Tên, 2-value | 4/4 items {0,1,255,256} | Đã có dữ liệu và chạy đủ các điểm POST; không đồng nghĩa các điểm đều Pass |
| Tên, 3-value feasible | 7/7 items {0,1,2,254,255,256,257} | Raw có -1 không thể biểu diễn: 7/8 realizable, 1 Not Feasible |
| Tên, Robust | 7/7 values {0,1,2,13,254,255,256} | Không đồng nhất với 3-value; 257 là nghĩa vụ 3-value |
| Boundary groups selected | 2/3 đủ concrete neighbors: B-01/02; B-03 chưa đủ | Chỉ giá=0 concrete, 2 epsilon planned; tổng biên giá còn Unknown |
| Interaction đã chọn | 9/9 witness tuple dự kiến D-01..06,08..10 | Cần fixture; không exhaustive mọi combination. D-07 exploratory không tính known interaction |
| Executed | 24/35 | 24 run JSON; không tính 11 ca chưa chạy |
| Passed có bằng chứng | 10/24 ca đã chạy | 14/24 Fail; không lấy 10/35 làm pass rate của nhóm đã chạy |

Bảy điểm biên tên feasible đã có ca Ready và run POST. Kết quả từng điểm: n0 Fail; n1 Pass; n2 Pass; n254 Pass; n255 Pass; n256 Fail; n257 Fail. Không suy Ready hoặc Executed thành Passed coverage.

### Gaps / exclusions và cách giải quyết

- [U] P15-Q-01: precision/resolution giá; chỉ sau xác nhận mới instantiate TC-32. Không đặt upper max để đủ công thức; chưa thử serialization non-finite/type.
- [U] P15-Q-04: cần chính sách xóa và observable hậu xóa có nguồn để hoàn thiện TC-07/08. Chưa assert list removal/404/hard delete; code SQL không thay specification.
- [A] P15-A-01 / Q-06: main hoặc người phụ trách môi trường cấp A/B/C/token và reset; đã xác minh cho 24 ca API; 6 ca có bước UI vẫn Blocked. Status được cập nhật theo từng run JSON.
- [U] Q-02/05: whitespace, Unicode, null, not-found/schema; TC-33/34 exploratory không có expected pass/fail. PUT/DELETE target vắng chưa thiết kế.
- [S] R-11 là toàn bộ sản phẩm khác nhưng TC-05/06/35 chỉ lấy mẫu B; UI tức thời, UI sau reload và API được đối chiếu riêng. Cần inventory snapshot tất cả ID để tăng coverage; không khẳng định chứng minh phổ quát.
- Chưa chọn tất cả endpoints tên trên update/UI, missing category/name PUT, thiếu price UI; không gộp “đã phủ ở POST” thành “đã phủ cả UI/PUT”.
- FR-12 authorization là precondition; thiếu/non-admin/expired token thuộc bộ FR-12, không tạo ca tấn công hay tính vào FR-15. FR-16 import và các yêu cầu GUI FR-21..24 không thuộc denominator FR-15.
- description/imageUrl chỉ giữ baseline, chưa có constraint nên không invent max/URL policy. Không tạo screenshots folder hoặc ảnh khi chưa chạy.



### Bằng chứng thực thi

[Summary 24 ca API](test_cases.md). Mỗi TC đã chạy dẫn tới request/response, snapshot và assertions trong test_cases.md. Không tính TC-06/35 là đã chạy vì còn bước reload UI.


## Log thực thi API theo test case

Các JSON dưới đây là bằng chứng của từng ca; token và mật khẩu không được lưu. Chỉ dùng database cô lập.

### RUN-P15-TC-01

```json
{
  "id": "API-SUITE-P15-TC-01",
  "tcId": "P15-TC-01",
  "time": "2026-10-21T04:15:02.556Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "P15 Product N",
    "price": 100000,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Chấp nhận và lưu đúng dữ liệu; GET list/detail khớp.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900003
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900003,
        "name": "P15 Product N",
        "price": 100000,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": {
    "status": 200,
    "data": {
      "id": 900003,
      "name": "P15 Product N",
      "price": 100000,
      "description": "P15 fixture N",
      "imageUrl": "https://placehold.co/300x300/png?text=P15N",
      "category_id": 1
    }
  },
  "assertions": {
    "accepted": true,
    "oneNewProduct": true,
    "listMatches": true,
    "detailMatches": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; new products=1; failed assertions=none",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-02

```json
{
  "id": "API-SUITE-P15-TC-02",
  "tcId": "P15-TC-02",
  "time": "2026-10-21T04:15:02.576Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "GET",
  "url": "/api/products",
  "input": null,
  "expected": "Đọc đúng fixture sản phẩm.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "detail": null,
  "assertions": {
    "readAccepted": true,
    "A": true,
    "B": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; new products=0; failed assertions=none",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-03

```json
{
  "id": "API-SUITE-P15-TC-03",
  "tcId": "P15-TC-03",
  "time": "2026-10-21T04:15:02.592Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "GET",
  "url": "/api/products/900001",
  "input": null,
  "expected": "Đọc đúng fixture sản phẩm.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "id": 900001,
      "name": "P15 Product A",
      "price": 100000,
      "description": "P15 fixture A",
      "imageUrl": "https://placehold.co/300x300/png?text=P15A",
      "category_id": 1
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "detail": null,
  "assertions": {
    "readAccepted": true,
    "detailMatchesA": true,
    "matchesList": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; new products=0; failed assertions=none",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-09

```json
{
  "id": "API-SUITE-P15-TC-09",
  "tcId": "P15-TC-09",
  "time": "2026-10-21T04:15:02.609Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "",
    "price": 100000,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900004
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900004,
        "name": "",
        "price": 100000,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-10

```json
{
  "id": "API-SUITE-P15-TC-10",
  "tcId": "P15-TC-10",
  "time": "2026-10-21T04:15:02.626Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "A",
    "price": 100000,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Chấp nhận và lưu đúng dữ liệu; GET list/detail khớp.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900005
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900005,
        "name": "A",
        "price": 100000,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": {
    "status": 200,
    "data": {
      "id": 900005,
      "name": "A",
      "price": 100000,
      "description": "P15 fixture N",
      "imageUrl": "https://placehold.co/300x300/png?text=P15N",
      "category_id": 1
    }
  },
  "assertions": {
    "accepted": true,
    "oneNewProduct": true,
    "listMatches": true,
    "detailMatches": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; new products=1; failed assertions=none",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-11

```json
{
  "id": "API-SUITE-P15-TC-11",
  "tcId": "P15-TC-11",
  "time": "2026-10-21T04:15:02.643Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "AA",
    "price": 100000,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Chấp nhận và lưu đúng dữ liệu; GET list/detail khớp.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900006
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900006,
        "name": "AA",
        "price": 100000,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": {
    "status": 200,
    "data": {
      "id": 900006,
      "name": "AA",
      "price": "100000",
      "description": "P15 fixture N",
      "imageUrl": "https://placehold.co/300x300/png?text=P15N",
      "category_id": 1
    }
  },
  "assertions": {
    "accepted": true,
    "oneNewProduct": true,
    "listMatches": true,
    "detailMatches": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; new products=1; failed assertions=none",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-12

```json
{
  "id": "API-SUITE-P15-TC-12",
  "tcId": "P15-TC-12",
  "time": "2026-10-21T04:15:02.661Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "price": 100000,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Chấp nhận và lưu đúng dữ liệu; GET list/detail khớp.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900007
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900007,
        "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
        "price": 100000,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": {
    "status": 200,
    "data": {
      "id": 900007,
      "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      "price": 100000,
      "description": "P15 fixture N",
      "imageUrl": "https://placehold.co/300x300/png?text=P15N",
      "category_id": 1
    }
  },
  "assertions": {
    "accepted": true,
    "oneNewProduct": true,
    "listMatches": true,
    "detailMatches": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; new products=1; failed assertions=none",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-13

```json
{
  "id": "API-SUITE-P15-TC-13",
  "tcId": "P15-TC-13",
  "time": "2026-10-21T04:15:02.677Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "price": 100000,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Chấp nhận và lưu đúng dữ liệu; GET list/detail khớp.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900008
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900008,
        "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
        "price": 100000,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": {
    "status": 200,
    "data": {
      "id": 900008,
      "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      "price": "100000",
      "description": "P15 fixture N",
      "imageUrl": "https://placehold.co/300x300/png?text=P15N",
      "category_id": 1
    }
  },
  "assertions": {
    "accepted": true,
    "oneNewProduct": true,
    "listMatches": true,
    "detailMatches": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; new products=1; failed assertions=none",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-14

```json
{
  "id": "API-SUITE-P15-TC-14",
  "tcId": "P15-TC-14",
  "time": "2026-10-21T04:15:02.696Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "price": 100000,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Chấp nhận và lưu đúng dữ liệu; GET list/detail khớp.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900009
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900009,
        "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
        "price": 100000,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": {
    "status": 200,
    "data": {
      "id": 900009,
      "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      "price": 100000,
      "description": "P15 fixture N",
      "imageUrl": "https://placehold.co/300x300/png?text=P15N",
      "category_id": 1
    }
  },
  "assertions": {
    "accepted": true,
    "oneNewProduct": true,
    "listMatches": true,
    "detailMatches": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; new products=1; failed assertions=none",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-15

```json
{
  "id": "API-SUITE-P15-TC-15",
  "tcId": "P15-TC-15",
  "time": "2026-10-21T04:15:02.712Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "price": 100000,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900010
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900010,
        "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
        "price": 100000,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-16

```json
{
  "id": "API-SUITE-P15-TC-16",
  "tcId": "P15-TC-16",
  "time": "2026-10-21T04:15:02.730Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "price": 100000,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900011
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900011,
        "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
        "price": 100000,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-17

```json
{
  "id": "API-SUITE-P15-TC-17",
  "tcId": "P15-TC-17",
  "time": "2026-10-21T04:15:02.746Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "price": 100000,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900012
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900012,
        "name": null,
        "price": 100000,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-18

```json
{
  "id": "API-SUITE-P15-TC-18",
  "tcId": "P15-TC-18",
  "time": "2026-10-21T04:15:02.764Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "P15 Product N",
    "price": -1,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900013
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900013,
        "name": "P15 Product N",
        "price": -1,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-19

```json
{
  "id": "API-SUITE-P15-TC-19",
  "tcId": "P15-TC-19",
  "time": "2026-10-21T04:15:02.780Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "P15 Product N",
    "price": 0,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900014
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900014,
        "name": "P15 Product N",
        "price": 0,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-20

```json
{
  "id": "API-SUITE-P15-TC-20",
  "tcId": "P15-TC-20",
  "time": "2026-10-21T04:15:02.799Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "P15 Product N",
    "price": 1,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Chấp nhận và lưu đúng dữ liệu; GET list/detail khớp.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900015
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900015,
        "name": "P15 Product N",
        "price": 1,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": {
    "status": 200,
    "data": {
      "id": 900015,
      "name": "P15 Product N",
      "price": 1,
      "description": "P15 fixture N",
      "imageUrl": "https://placehold.co/300x300/png?text=P15N",
      "category_id": 1
    }
  },
  "assertions": {
    "accepted": true,
    "oneNewProduct": true,
    "listMatches": true,
    "detailMatches": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; new products=1; failed assertions=none",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-21

```json
{
  "id": "API-SUITE-P15-TC-21",
  "tcId": "P15-TC-21",
  "time": "2026-10-21T04:15:02.814Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "P15 Product N",
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 1
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900016
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900016,
        "name": "P15 Product N",
        "price": null,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 1
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-22

```json
{
  "id": "API-SUITE-P15-TC-22",
  "tcId": "P15-TC-22",
  "time": "2026-10-21T04:15:02.832Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "P15 Product N",
    "price": 100000,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N"
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900017
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900017,
        "name": "P15 Product N",
        "price": 100000,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": null
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-23

```json
{
  "id": "API-SUITE-P15-TC-23",
  "tcId": "P15-TC-23",
  "time": "2026-10-21T04:15:02.848Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "P15 Product N",
    "price": 100000,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 999999
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900018
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900018,
        "name": "P15 Product N",
        "price": 100000,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 999999
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=1; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-24

```json
{
  "id": "API-SUITE-P15-TC-24",
  "tcId": "P15-TC-24",
  "time": "2026-10-21T04:15:02.864Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "POST",
  "url": "/api/products",
  "input": {
    "name": "P15 Product N",
    "price": 100000,
    "description": "P15 fixture N",
    "imageUrl": "https://placehold.co/300x300/png?text=P15N",
    "category_id": 2
  },
  "expected": "Chấp nhận và lưu đúng dữ liệu; GET list/detail khớp.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product created",
      "id": 900019
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      },
      {
        "id": 900019,
        "name": "P15 Product N",
        "price": 100000,
        "description": "P15 fixture N",
        "imageUrl": "https://placehold.co/300x300/png?text=P15N",
        "category_id": 2
      }
    ]
  },
  "detail": {
    "status": 200,
    "data": {
      "id": 900019,
      "name": "P15 Product N",
      "price": 100000,
      "description": "P15 fixture N",
      "imageUrl": "https://placehold.co/300x300/png?text=P15N",
      "category_id": 2
    }
  },
  "assertions": {
    "accepted": true,
    "oneNewProduct": true,
    "listMatches": true,
    "detailMatches": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; new products=1; failed assertions=none",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-25

```json
{
  "id": "API-SUITE-P15-TC-25",
  "tcId": "P15-TC-25",
  "time": "2026-10-21T04:15:02.879Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "PUT",
  "url": "/api/products/900001",
  "input": {
    "name": "",
    "price": 100000,
    "description": "P15 fixture A",
    "imageUrl": "https://placehold.co/300x300/png?text=P15A",
    "category_id": 1
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product updated"
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=0; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-26

```json
{
  "id": "API-SUITE-P15-TC-26",
  "tcId": "P15-TC-26",
  "time": "2026-10-21T04:15:02.894Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "PUT",
  "url": "/api/products/900001",
  "input": {
    "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "price": 100000,
    "description": "P15 fixture A",
    "imageUrl": "https://placehold.co/300x300/png?text=P15A",
    "category_id": 1
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product updated"
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=0; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-27

```json
{
  "id": "API-SUITE-P15-TC-27",
  "tcId": "P15-TC-27",
  "time": "2026-10-21T04:15:02.911Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "PUT",
  "url": "/api/products/900001",
  "input": {
    "name": "P15 Product A",
    "price": 0,
    "description": "P15 fixture A",
    "imageUrl": "https://placehold.co/300x300/png?text=P15A",
    "category_id": 1
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product updated"
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 0,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=0; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-28

```json
{
  "id": "API-SUITE-P15-TC-28",
  "tcId": "P15-TC-28",
  "time": "2026-10-21T04:15:02.927Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "PUT",
  "url": "/api/products/900001",
  "input": {
    "name": "P15 Product A",
    "description": "P15 fixture A",
    "imageUrl": "https://placehold.co/300x300/png?text=P15A",
    "category_id": 1
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product updated"
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": null,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=0; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```

### RUN-P15-TC-29

```json
{
  "id": "API-SUITE-P15-TC-29",
  "tcId": "P15-TC-29",
  "time": "2026-10-21T04:15:02.944Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "fixture": "Independent C={1,2}, A id=900001 and B id=900002 in private DB, verified through API before every case.",
  "method": "PUT",
  "url": "/api/products/900001",
  "input": {
    "name": "P15 Product A",
    "price": 100000,
    "description": "P15 fixture A",
    "imageUrl": "https://placehold.co/300x300/png?text=P15A",
    "category_id": 999999
  },
  "expected": "Không chấp nhận dữ liệu vi phạm FR-15.",
  "before": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 1
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "categories": {
    "status": 200,
    "data": [
      {
        "id": 1,
        "name": "Điện thoại"
      },
      {
        "id": 2,
        "name": "Laptop"
      }
    ]
  },
  "response": {
    "status": 200,
    "data": {
      "message": "Product updated"
    }
  },
  "after": {
    "status": 200,
    "data": [
      {
        "id": 900001,
        "name": "P15 Product A",
        "price": 100000,
        "description": "P15 fixture A",
        "imageUrl": "https://placehold.co/300x300/png?text=P15A",
        "category_id": 999999
      },
      {
        "id": 900002,
        "name": "P15 Product B",
        "price": 200000,
        "description": "P15 fixture B",
        "imageUrl": "https://placehold.co/300x300/png?text=P15B",
        "category_id": 2
      }
    ]
  },
  "detail": null,
  "assertions": {
    "notAccepted": false,
    "violationNotPersisted": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; new products=0; failed assertions=notAccepted,violationNotPersisted",
  "evidence": [],
  "scope": "Exact API-only TC; no Web Admin UI run. Cards requiring UI reload are excluded."
}
```
