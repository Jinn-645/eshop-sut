# FR-09 — Bộ test thiết kế

32 ca đã loại trùng: **14 đã chạy trên API cô lập, 10 Pass và 4 Fail; 18 Not Run**. Actual và run JSON được ghi tại từng card; không có ảnh UI coupon. Bảng này là Domain Testing Matrix; các card bên dưới bổ sung precondition, steps, oracle và trace. “Blocked” nghĩa thiết kế có căn cứ nhưng chưa có fixture/credential/môi trường được cấp (P09-Q-03); không có nghĩa đã thử chạy thất bại. “Needs Clarification” còn thiếu quyết định thiết kế; nếu đồng thời thiếu fixture thì ưu tiên ghi trạng thái này.

## Precondition và hành động dùng chung
**PC-01:** Chỉ thực hiện trong đợt execution riêng được cấp quyền. Người phụ trách cung cấp môi trường cô lập và snapshot theo từng ca. Xác minh code/active/E/M/L/type/value theo feature_analysis, user_id=2 đúng là test@eshop.com và count của đúng cặp user/coupon. Không dùng seed file như chứng cứ DB hiện tại.

**PC-02:** JWT2 là credential hợp lệ do môi trường cấp cho user2, còn hạn tại t kiểm thử; đây là fixture reference, không phải token cụ thể đã thu thập. expired là JWT có chữ ký hợp lệ của user2 nhưng exp đã qua ở clock kiểm thử, cần được cấp. malformed dùng literal `not-a-jwt`. Không đăng nhập/tạo token trong lượt thiết kế này.

**PC-03:** Các ca không phải clock dùng thời điểm tham chiếu thiết kế `2026-06-15T12:00:00Z`, mã 2099 còn hạn và EXPIRED hết hạn. Đây là yêu cầu clock của môi trường tương lai, không nói đã đổi clock hoặc đã chạy trong quá khứ. Đợt API đã cấp clock cố định cho 14 ca bằng wrapper trong tiến trình riêng; không đổi clock hệ điều hành. Không cần chọn cách parse E để phân biệt hai mốc cách nhau nhiều năm; các ca sát E vẫn chờ Q-02.

**S-API:** (1) Người chạy xác minh PC và snapshot của đúng card; chưa đủ thì không gửi request. (2) Chuẩn bị JSON `{"code":<code>,"total_amount":<T>,"user_id":2}`, giữ nguyên khoảng trắng/chữ thường; đặt Content-Type application/json. Dùng header Authorization: Bearer JWT2, trừ override. (3) Trong đợt execution được cấp quyền, gửi đúng một POST `/api/apply-coupon`. (4) Quan sát JSON và quyết định áp mã; với ca hợp lệ so hai trường discount_amount/final_amount với oracle; với ca C sai xác nhận không được áp dụng thành công. Chỉ ghi status/message thực tế, không assert literal chưa có [S]. Không checkout, không gọi coupon-usage; side effects chưa có hợp đồng nên chưa assert state không đổi.

Card ghi toàn bộ tuple (code,T,user,uses,t/auth) nhờ mặc định nêu trên, có override rõ. Mỗi card trace đến R và EP; nguồn oracle theo R trong [analysis](domain_testing.md). Positive dùng R-06/07/08/09; negative dùng điều kiện R-01…05 kết hợp R-08. Điều kiện false không tự chứng minh error schema. Symbolic/unresolved chưa phải ca chạy được.

## Matrix
| TC | code | T | uses(user2) | auth | Type | Readiness |
| --- | --- | --- | --- | --- | --- | --- |
| P09-TC-01 | "BIGBUY" | 600000 | 0 | JWT2 | EP-Valid | Ready |
| P09-TC-02 | "SAVE10" | 500000 | 0 | JWT2 | EP-Valid | Ready |
| P09-TC-03 | "VIP100" | 400000 | 0 | JWT2 | EP-Valid | Ready |
| P09-TC-04 | "NO_SUCH_P09" | 600000 | N/A | JWT2 | EP-Invalid | Ready |
| P09-TC-05 | "INACTIVE09" | 600000 | 0 | JWT2 | EP-Invalid | Ready |
| P09-TC-06 | "EXPIRED" | 600000 | 0 | JWT2 | EP-Invalid | Ready |
| P09-TC-07 | "BIGBUY" | 600000 | 0 | missing | EP-Invalid | Ready |
| P09-TC-08 | "BIGBUY" | 600000 | 0 | malformed | EP-Invalid | Ready |
| P09-TC-09 | "BIGBUY" | 499998 | 0 | JWT2 | BVA | Needs Clarification |
| P09-TC-10 | "BIGBUY" | 499999 | 0 | JWT2 | BVA | Needs Clarification |
| P09-TC-11 | "BIGBUY" | 500000 | 0 | JWT2 | BVA | Needs Clarification |
| P09-TC-12 | "BIGBUY" | 500001 | 0 | JWT2 | BVA | Needs Clarification |
| P09-TC-13 | "VIP100" | 299998 | 0 | JWT2 | BVA | Needs Clarification |
| P09-TC-14 | "VIP100" | 299999 | 0 | JWT2 | BVA | Needs Clarification |
| P09-TC-15 | "VIP100" | 300000 | 0 | JWT2 | BVA | Needs Clarification |
| P09-TC-16 | "VIP100" | 300001 | 0 | JWT2 | BVA | Needs Clarification |
| P09-TC-17 | "SAVE10" | 300001 | 0 | JWT2 | Unresolved | Needs Clarification |
| P09-TC-18 | "BIGBUY" | 600000 | 1 | JWT2 | BVA | Ready |
| P09-TC-19 | "BIGBUY" | 600000 | 2 | JWT2 | BVA | Ready |
| P09-TC-20 | "VIP100" | 400000 | 1 | JWT2 | BVA | Ready |
| P09-TC-21 | "VIP100" | 400000 | 2 | JWT2 | BVA | Ready |
| P09-TC-22 | "VIP100" | 400000 | 3 | JWT2 | BVA | Ready |
| P09-TC-23 | "BIGBUY" | 600000 | 0 | JWT2 | BVA-Symbolic | Needs Clarification |
| P09-TC-24 | "BIGBUY" | 600000 | 0 | JWT2 | BVA-Symbolic | Needs Clarification |
| P09-TC-25 | "BIGBUY" | 600000 | 0 | JWT2 | BVA-Symbolic | Needs Clarification |
| P09-TC-26 | "BIGBUY" | 600000 | 0 | JWT2 | BVA-Symbolic | Needs Clarification |
| P09-TC-27 | (missing key) | 600000 | 0 | JWT2 | Exploratory | Needs Clarification |
| P09-TC-28 | "" | 600000 | 0 | JWT2 | Exploratory | Needs Clarification |
| P09-TC-29 | " BIGBUY " | 600000 | 0 | JWT2 | Exploratory | Needs Clarification |
| P09-TC-30 | "bigbuy" | 600000 | 0 | JWT2 | Exploratory | Needs Clarification |
| P09-TC-31 | "BIGBUY" | 600000 | 1 | JWT2 | Exploratory | Needs Clarification |
| P09-TC-32 | "BIGBUY" | 600000 | 0 | expired | EP-Invalid | Ready |

## Ca có quy tắc xác định và probe tiền có điều kiện

### P09-TC-01 — BIGBUY nominal, fixed
- Mục tiêu/type: EP-Valid; C1…C5=T; nominal usage L1 là singleton0.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=0.
- Data: code="BIGBUY", total_amount=600000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: d=50000; F=550000.
- Trace rules: P09-R-01, P09-R-02, P09-R-03, P09-R-04, P09-R-05, P09-R-07, P09-R-08, P09-R-09. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-15, P09-EP-22. BVA: P09-B-03/0.
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Pass**.
- Actual: HTTP 200; failed assertions=none. [Run evidence](test_cases.md#run-p09-tc-01).

### P09-TC-02 — SAVE10, phần trăm cho tổng tròn
- Mục tiêu/type: EP-Valid; C1…C5=T; kết quả nguyên nên không phụ thuộc rounding.
- Precondition: PC-01…03. Xác minh coupon "SAVE10" theo PC-01; count user2=0.
- Data: code="SAVE10", total_amount=500000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: d=50000; F=450000 theo 500000×10/100.
- Trace rules: P09-R-01, P09-R-02, P09-R-03, P09-R-04, P09-R-05, P09-R-06, P09-R-08, P09-R-09. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-14, P09-EP-21. BVA: N/A (không thêm biên có thứ tự).
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Fail**.
- Actual: HTTP 200; failed assertions=discountCorrect,finalCorrect. [Run evidence](test_cases.md#run-p09-tc-02).

### P09-TC-03 — VIP100 nominal và count bằng 0
- Mục tiêu/type: EP-Valid; C1…C5=T; uses0 là nominal trong miền hẹp {0,1}.
- Precondition: PC-01…03. Xác minh coupon "VIP100" theo PC-01; count user2=0.
- Data: code="VIP100", total_amount=400000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: d=100000; F=300000.
- Trace rules: P09-R-01, P09-R-02, P09-R-03, P09-R-04, P09-R-05, P09-R-07, P09-R-08, P09-R-09. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-15, P09-EP-22. BVA: P09-B-04/0, P09-B-06/0.
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Pass**.
- Actual: HTTP 200; failed assertions=none. [Run evidence](test_cases.md#run-p09-tc-03).

### P09-TC-04 — Không có record coupon
- Mục tiêu/type: EP-Invalid; Chỉ nhắm existence; C2,C3,C5=N/A, không gán thuộc tính record giả.
- Precondition: PC-01…03. Xác minh NO_SUCH_P09 không tồn tại; không đặt uses/E/M/L cho record vắng.
- Data: code="NO_SUCH_P09", total_amount=600000, user_id=2; uses=N/A; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã: C1 sai vì không có record. Không tự đặt status/message.
- Trace rules: P09-R-01, P09-R-08. EP: P09-EP-02, P09-EP-08, P09-EP-23. BVA: N/A (không thêm biên có thứ tự).
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Pass**.
- Actual: HTTP 404; failed assertions=none. [Run evidence](test_cases.md#run-p09-tc-04).

### P09-TC-05 — Có record nhưng inactive
- Mục tiêu/type: EP-Invalid; Fixture active0, fixed50000,M500000,E2099-12-31,L1; chỉ C1 sai.
- Precondition: PC-01…03. Cung cấp INACTIVE09: active0,type fixed,value50000,M500000,E2099-12-31,L1,uses0.
- Data: code="INACTIVE09", total_amount=600000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã: active=0, dù các thuộc tính còn lại thỏa.
- Trace rules: P09-R-01, P09-R-08. EP: P09-EP-03, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-23. BVA: N/A (không thêm biên có thứ tự).
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Pass**.
- Actual: HTTP 404; failed assertions=none. [Run evidence](test_cases.md#run-p09-tc-05).

### P09-TC-06 — EXPIRED hết hạn, còn đủ tổng
- Mục tiêu/type: EP-Invalid; C1,C3,C4,C5=T; chỉ C2 sai. Đây là probe xa hạn, không là BVA clock.
- Precondition: PC-01…03. Xác minh coupon "EXPIRED" theo PC-01; count user2=0.
- Data: code="EXPIRED", total_amount=600000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã: t năm2026 sau E2020-01-01.
- Trace rules: P09-R-02, P09-R-08. EP: P09-EP-01, P09-EP-05, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-23. BVA: N/A (không thêm biên có thứ tự).
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Pass**.
- Actual: HTTP 400; failed assertions=none. [Run evidence](test_cases.md#run-p09-tc-06).

### P09-TC-07 — Thiếu JWT dù body có user_id
- Mục tiêu/type: EP-Invalid; C1,C2,C3=T; C4=F; C5=? do chưa có identity xác thực.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=0.
- Data: code="BIGBUY", total_amount=600000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Không gửi Authorization.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã do không có JWT hợp lệ; user_id=2 không thay thế đăng nhập.
- Trace rules: P09-R-04, P09-R-08. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-09, P09-EP-23. BVA: N/A (không thêm biên có thứ tự).
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Fail**.
- Actual: HTTP 200; failed assertions=notApplied. [Run evidence](test_cases.md#run-p09-tc-07).

### P09-TC-08 — Token sai cấu trúc
- Mục tiêu/type: EP-Invalid; Tách missing và invalid token; C5=? dù fixture user2 uses0.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=0.
- Data: code="BIGBUY", total_amount=600000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer not-a-jwt.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã: Bearer not-a-jwt không thỏa validJWT.
- Trace rules: P09-R-04, P09-R-08. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-10, P09-EP-23. BVA: N/A (không thêm biên có thứ tự).
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Fail**.
- Actual: HTTP 200; failed assertions=notApplied. [Run evidence](test_cases.md#run-p09-tc-08).

### P09-TC-09 — BIGBUY M−2 theo δ giả định
- Mục tiêu/type: BVA; Chỉ C3 sai; Q-01 chưa xác nhận precision.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=0.
- Data: code="BIGBUY", total_amount=499998, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã vì 499998<500000; vai trò neighbor có điều kiện P09-A-01.
- Trace rules: P09-R-03, P09-R-08. EP: P09-EP-01, P09-EP-04, P09-EP-07, P09-EP-08, P09-EP-12, P09-EP-23. BVA: P09-B-01/499998.
- Readiness: **Needs Clarification** — P09-A-01 / P09-Q-01: δ=1 chưa được chấp nhận; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-10 — BIGBUY M−1 theo δ giả định
- Mục tiêu/type: BVA; Chỉ C3 sai; OFF conditional theo A-01.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=0.
- Data: code="BIGBUY", total_amount=499999, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã vì 499999<500000.
- Trace rules: P09-R-03, P09-R-08. EP: P09-EP-01, P09-EP-04, P09-EP-07, P09-EP-08, P09-EP-12, P09-EP-23. BVA: P09-B-01/499999.
- Readiness: **Needs Clarification** — P09-A-01 / P09-Q-01: δ=1 chưa được chấp nhận; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-11 — BIGBUY đúng ngưỡng M
- Mục tiêu/type: BVA; C1…C5=T; oracle equality rõ; cả nhóm BVA vẫn chờ Q-01 xác nhận lattice.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=0.
- Data: code="BIGBUY", total_amount=500000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Áp dụng: d=50000; F=450000. T=M thỏa >=.
- Trace rules: P09-R-03, P09-R-07, P09-R-08, P09-R-09. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-15, P09-EP-22. BVA: P09-B-01/500000.
- Readiness: **Needs Clarification** — P09-A-01 / P09-Q-01: δ=1 chưa được chấp nhận; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-12 — BIGBUY M+1 theo δ giả định
- Mục tiêu/type: BVA; C1…C5=T; fixed giữ phép tính rõ, không kéo rounding percent vào.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=0.
- Data: code="BIGBUY", total_amount=500001, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Áp dụng: d=50000; F=450001.
- Trace rules: P09-R-03, P09-R-07, P09-R-08, P09-R-09. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-15, P09-EP-22. BVA: P09-B-01/500001.
- Readiness: **Needs Clarification** — P09-A-01 / P09-Q-01: δ=1 chưa được chấp nhận; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-13 — VIP100 M−2 theo δ giả định
- Mục tiêu/type: BVA; Chỉ C3 sai; Q-01.
- Precondition: PC-01…03. Xác minh coupon "VIP100" theo PC-01; count user2=0.
- Data: code="VIP100", total_amount=299998, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã vì 299998<300000.
- Trace rules: P09-R-03, P09-R-08. EP: P09-EP-01, P09-EP-04, P09-EP-07, P09-EP-08, P09-EP-12, P09-EP-23. BVA: P09-B-02/299998.
- Readiness: **Needs Clarification** — P09-A-01 / P09-Q-01: δ=1 chưa được chấp nhận; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-14 — VIP100 M−1 theo δ giả định
- Mục tiêu/type: BVA; Chỉ C3 sai; Q-01.
- Precondition: PC-01…03. Xác minh coupon "VIP100" theo PC-01; count user2=0.
- Data: code="VIP100", total_amount=299999, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã vì 299999<300000.
- Trace rules: P09-R-03, P09-R-08. EP: P09-EP-01, P09-EP-04, P09-EP-07, P09-EP-08, P09-EP-12, P09-EP-23. BVA: P09-B-02/299999.
- Readiness: **Needs Clarification** — P09-A-01 / P09-Q-01: δ=1 chưa được chấp nhận; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-15 — VIP100 đúng ngưỡng M
- Mục tiêu/type: BVA; C1…C5=T; ON valid; Q-01 cho nhóm neighbor.
- Precondition: PC-01…03. Xác minh coupon "VIP100" theo PC-01; count user2=0.
- Data: code="VIP100", total_amount=300000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Áp dụng: d=100000; F=200000.
- Trace rules: P09-R-03, P09-R-07, P09-R-08, P09-R-09. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-15, P09-EP-22. BVA: P09-B-02/300000.
- Readiness: **Needs Clarification** — P09-A-01 / P09-Q-01: δ=1 chưa được chấp nhận; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-16 — VIP100 M+1 theo δ giả định
- Mục tiêu/type: BVA; C1…C5=T; oracle fixed không có phần thập phân.
- Precondition: PC-01…03. Xác minh coupon "VIP100" theo PC-01; count user2=0.
- Data: code="VIP100", total_amount=300001, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Áp dụng: d=100000; F=200001.
- Trace rules: P09-R-03, P09-R-07, P09-R-08, P09-R-09. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-15, P09-EP-22. BVA: P09-B-02/300001.
- Readiness: **Needs Clarification** — P09-A-01 / P09-Q-01: δ=1 chưa được chấp nhận; đồng thời chưa có fixture.
- Status: **Not Run**.

## Rounding unresolved — tách riêng

### P09-TC-17 — SAVE10 tổng lẻ, chờ rounding oracle
- Mục tiêu/type: Unresolved; Không lấy Math.floor trong code làm expected; cần precision/rounding hợp đồng.
- Precondition: PC-01…03. Xác minh coupon "SAVE10" theo PC-01; count user2=0.
- Data: code="SAVE10", total_amount=300001, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Giá trị đại số d=30000.1,F=270000.9; C1…C5=T. Chưa thể assert giá trị JSON cuối cùng sau round/format vì Q-01.
- Trace rules: P09-R-03, P09-R-06, P09-R-08, P09-R-09. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-14, P09-EP-21. BVA: N/A (không thêm biên có thứ tự).
- Readiness: **Needs Clarification** — P09-Q-01: thiếu precision/rounding oracle; đồng thời chưa có fixture.
- Status: **Not Run**.

## Biên lượt dùng

### P09-TC-18 — BIGBUY dùng đúng L=1
- Mục tiêu/type: BVA; C1…C4=T; chỉ C5 sai, ON invalid.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=1.
- Data: code="BIGBUY", total_amount=600000, user_id=2; uses=1; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã vì 1<1 sai.
- Trace rules: P09-R-05, P09-R-08. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-13, P09-EP-23. BVA: P09-B-03/1.
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Pass**.
- Actual: HTTP 400; failed assertions=none. [Run evidence](test_cases.md#run-p09-tc-18).

### P09-TC-19 — BIGBUY dùng L+1=2
- Mục tiêu/type: BVA; Count2 có thể biểu diễn; trạng thái DB cần fixture, không giả có thể tạo bằng luồng hợp lệ.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=2.
- Data: code="BIGBUY", total_amount=600000, user_id=2; uses=2; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã vì 2<1 sai.
- Trace rules: P09-R-05, P09-R-08. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-13, P09-EP-23. BVA: P09-B-03/2.
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Pass**.
- Actual: HTTP 400; failed assertions=none. [Run evidence](test_cases.md#run-p09-tc-19).

### P09-TC-20 — VIP100 dùng L−1=1
- Mục tiêu/type: BVA; C1…C5=T; OFF valid; không tạo ca EP trùng.
- Precondition: PC-01…03. Xác minh coupon "VIP100" theo PC-01; count user2=1.
- Data: code="VIP100", total_amount=400000, user_id=2; uses=1; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Áp dụng: d=100000; F=300000 vì 1<2.
- Trace rules: P09-R-05, P09-R-07, P09-R-08, P09-R-09. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-15, P09-EP-22. BVA: P09-B-04/1, P09-B-06/1.
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Pass**.
- Actual: HTTP 200; failed assertions=none. [Run evidence](test_cases.md#run-p09-tc-20).

### P09-TC-21 — VIP100 dùng đúng L=2
- Mục tiêu/type: BVA; C1…C4=T; chỉ C5 sai.
- Precondition: PC-01…03. Xác minh coupon "VIP100" theo PC-01; count user2=2.
- Data: code="VIP100", total_amount=400000, user_id=2; uses=2; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã vì 2<2 sai.
- Trace rules: P09-R-05, P09-R-08. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-13, P09-EP-23. BVA: P09-B-04/2.
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Pass**.
- Actual: HTTP 400; failed assertions=none. [Run evidence](test_cases.md#run-p09-tc-21).

### P09-TC-22 — VIP100 dùng L+1=3
- Mục tiêu/type: BVA; C1…C4=T; fixture count3, chưa chứng minh reachable bằng UI, không kết luận infeasible.
- Precondition: PC-01…03. Xác minh coupon "VIP100" theo PC-01; count user2=3.
- Data: code="VIP100", total_amount=400000, user_id=2; uses=3; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã vì 3<2 sai.
- Trace rules: P09-R-05, P09-R-08. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-13, P09-EP-23. BVA: P09-B-04/3.
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Pass**.
- Actual: HTTP 400; failed assertions=none. [Run evidence](test_cases.md#run-p09-tc-22).

## Thời gian symbolic — tách riêng, chưa Ready

### P09-TC-23 — Thời gian E−ε
- Mục tiêu/type: BVA-Symbolic; C1,C3,C4,C5=T; OFF valid; Q-02.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=0.
- Data: code="BIGBUY", total_amount=600000, user_id=2; uses=0; t=E−ε. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên. Trước bước 2 phải giải quyết Q-02 và đặt/giữ clock tại điểm symbolic; chưa thể hiện thực thao tác này.
- Oracle: Nếu t=E−ε biểu diễn được: áp dụng d=50000,F=550000.
- Trace rules: P09-R-02, P09-R-07, P09-R-08, P09-R-09. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-15, P09-EP-22. BVA: P09-B-05/E-eps.
- Readiness: **Needs Clarification** — P09-Q-02: chưa có ε, timezone/clock interface; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-24 — Thời gian đúng E
- Mục tiêu/type: BVA-Symbolic; ON invalid; comparator rõ nhưng chưa có timestamp/clock setup, Q-02.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=0.
- Data: code="BIGBUY", total_amount=600000, user_id=2; uses=0; t=E. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên. Trước bước 2 phải giải quyết Q-02 và đặt/giữ clock tại điểm symbolic; chưa thể hiện thực thao tác này.
- Oracle: Không áp dụng: t=E không thỏa t<E.
- Trace rules: P09-R-02, P09-R-08. EP: P09-EP-01, P09-EP-05, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-23. BVA: P09-B-05/E.
- Readiness: **Needs Clarification** — P09-Q-02: chưa có ε, timezone/clock interface; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-25 — Thời gian E+ε
- Mục tiêu/type: BVA-Symbolic; C1,C3,C4,C5=T; OUT invalid; Q-02.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=0.
- Data: code="BIGBUY", total_amount=600000, user_id=2; uses=0; t=E+ε. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên. Trước bước 2 phải giải quyết Q-02 và đặt/giữ clock tại điểm symbolic; chưa thể hiện thực thao tác này.
- Oracle: Nếu t=E+ε biểu diễn được: không áp dụng vì t>E.
- Trace rules: P09-R-02, P09-R-08. EP: P09-EP-01, P09-EP-05, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-23. BVA: P09-B-05/E+eps.
- Readiness: **Needs Clarification** — P09-Q-02: chưa có ε, timezone/clock interface; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-26 — Thời gian E−2ε
- Mục tiêu/type: BVA-Symbolic; Bổ sung neighbor của endpoint E−ε cho đủ 3-value; Q-02.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=0.
- Data: code="BIGBUY", total_amount=600000, user_id=2; uses=0; t=E−2ε. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên. Trước bước 2 phải giải quyết Q-02 và đặt/giữ clock tại điểm symbolic; chưa thể hiện thực thao tác này.
- Oracle: Nếu t=E−2ε biểu diễn được: áp dụng d=50000,F=550000.
- Trace rules: P09-R-02, P09-R-07, P09-R-08, P09-R-09. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-08, P09-EP-12, P09-EP-15, P09-EP-22. BVA: P09-B-05/E-2eps.
- Readiness: **Needs Clarification** — P09-Q-02: chưa có ε, timezone/clock interface; đồng thời chưa có fixture.
- Status: **Not Run**.

## Exploratory và identity chưa có hợp đồng

### P09-TC-27 — Body thiếu code
- Mục tiêu/type: Exploratory; Không quy missing tương đương not-found; code domain chưa xác định.
- Precondition: PC-01…03. Xác minh coupon context theo PC-01; count user2=0.
- Data: code=bỏ key, total_amount=600000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Chưa có acceptance/error contract cho missing code; ghi response thực sau khi được phép chạy và sau xác nhận Q-05; chưa gán reject/status.
- Trace rules: P09-R-01, P09-R-08. EP: P09-EP-16. BVA: N/A (không thêm biên có thứ tự).
- Readiness: **Needs Clarification** — P09-Q-05: thiếu policy/oracle; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-28 — Code chuỗi rỗng
- Mục tiêu/type: Exploratory; Singleton empty, không có đại diện interior và không suy length boundary.
- Precondition: PC-01…03. Xác minh coupon "" theo PC-01; count user2=0.
- Data: code="", total_amount=600000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Oracle acceptance/error chưa rõ (Q-05); không lấy lỗi mặc định trong code làm đặc tả.
- Trace rules: P09-R-01, P09-R-08. EP: P09-EP-17. BVA: N/A (không thêm biên có thứ tự).
- Readiness: **Needs Clarification** — P09-Q-05: thiếu policy/oracle; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-29 — Code có khoảng trắng bao quanh
- Mục tiêu/type: Exploratory; Gửi trực tiếp API để không bị UI trim che dữ liệu; Q-05.
- Precondition: PC-01…03. Xác minh coupon " BIGBUY " theo PC-01; count user2=0.
- Data: code=" BIGBUY ", total_amount=600000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Chưa biết API có trim; không tự kết luận phải áp dụng hay từ chối.
- Trace rules: P09-R-01, P09-R-08. EP: P09-EP-18. BVA: N/A (không thêm biên có thứ tự).
- Readiness: **Needs Clarification** — P09-Q-05: thiếu policy/oracle; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-30 — Code chữ thường
- Mục tiêu/type: Exploratory; So payload nguyên văn; không bổ sung policy normalization.
- Precondition: PC-01…03. Xác minh coupon "bigbuy" theo PC-01; count user2=0.
- Data: code="bigbuy", total_amount=600000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Chưa biết case sensitivity ở API; Q-05, không lấy UI uppercase làm expected.
- Trace rules: P09-R-01, P09-R-08. EP: P09-EP-19. BVA: N/A (không thêm biên có thứ tự).
- Readiness: **Needs Clarification** — P09-Q-05: thiếu policy/oracle; đồng thời chưa có fixture.
- Status: **Not Run**.

### P09-TC-31 — JWT và body khác identity
- Mục tiêu/type: Exploratory; JWT user2, body.user_id=1, uses(user2)=1,uses(user1)=0; không khẳng định lỗi dựa UI.
- Precondition: PC-01…03. Cung cấp JWT user2 uses1 và user1 uses0 với BIGBUY; body.user_id=1.
- Data: code="BIGBUY", total_amount=600000, user_id=1; uses=1; t=2026-06-15T12:00:00Z. Authorization: Bearer JWT2 theo PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Chưa rõ identity ưu tiên: user2 hết lượt, user1 còn lượt. Chỉ ghi hai khả năng đối chiếu, chưa assert accept/reject; Q-04.
- Trace rules: P09-R-04, P09-R-05, P09-R-08. EP: P09-EP-20. BVA: N/A (không thêm biên có thứ tự).
- Readiness: **Needs Clarification** — P09-Q-04: thiếu policy/oracle; đồng thời chưa có fixture.
- Status: **Not Run**.

## Token hết hạn — có rule, thiếu credential fixture

### P09-TC-32 — JWT đúng cấu trúc nhưng đã hết hạn
- Mục tiêu/type: EP-Invalid; C1,C2,C3=T; C4=F; C5=? vì identity không được xác thực; credential hết hạn đã được kiểm chứng trong đợt API riêng.
- Precondition: PC-01…03. Xác minh coupon "BIGBUY" theo PC-01; count user2=0.
- Data: code="BIGBUY", total_amount=600000, user_id=2; uses=0; t=2026-06-15T12:00:00Z. Authorization: Bearer credential JWT hết hạn từ PC-02.
- Actions: thực hiện S-API bước 1→4 với đúng data trên.
- Oracle: Không áp dụng mã: JWT hết hạn không hợp lệ dù body.user_id=2.
- Trace rules: P09-R-04, P09-R-08. EP: P09-EP-01, P09-EP-04, P09-EP-06, P09-EP-11, P09-EP-23. BVA: N/A (không thêm biên có thứ tự).
- Readiness: **Ready** — snapshot coupon/count, clock tiến trình 2026-06-15T12:00:00Z và JWT user2 đã được xác minh trên bản sao API riêng.
- Status: **Fail**.
- Actual: HTTP 200; failed assertions=notApplied. [Run evidence](test_cases.md#run-p09-tc-32).

## Rà soát và giới hạn
TC-01/03 được tái dùng cho count0, TC-20 cho count1; không tạo ca EP riêng trùng data/behavior. BIGBUY và VIP100 ở đúng M khác cấu hình và công thức tiền nên giữ cả hai slice. TC-02 kiểm công thức percent kết quả nguyên; TC-17 giữ riêng vì oracle rounding chưa xác định. TC-07/08/32 tách thiếu, malformed và expired JWT, không gộp thành một lỗi token.

Hiện có 14 Ready đã chạy và 18 Needs Clarification chưa chạy; không còn ca Blocked trong feature này. Trong 32 ca có 23 ca định nghĩa giá trị nghiệp vụ bằng số/chuỗi, 4 ca clock symbolic và 5 ca exploratory (27…31); “23” không đồng nghĩa 23 runnable vì JWT/state vẫn là fixture reference của kế hoạch chưa chạy. Execution=14/32, Pass=10/14, Fail=4/14; 18 ca còn lại Not Run. Null/type/giá trị âm của T, precision tiền, code quá dài và tổ hợp nhiều lỗi chưa có rule hoặc chưa phân tích; không tạo thêm ca chỉ để tăng số lượng.


## FR-09 — Traceability và coverage

Scope version: FR-09 README v2.0, API §5.1, code đọc tại revision 85af3ba875c88283615e22cb108f13e2fccaf0e9. [Nguồn/rule](domain_testing.md) → [EP/domain](domain_testing.md) → [boundary items](boundary_value_analysis.md) → [test cases](test_cases.md). [bảng tổng hợp test case](test_cases.md) là danh sách tổng hợp cùng 32 ID.

### Rule → EP/Boundary → TC
Cột TC ghi phần số, ví dụ 01 là P09-TC-01. Mapping đầy đủ R/EP/B còn có trong mỗi card và JSON.

| Rule | EP / Boundary | TC | Gap |
| --- | --- | --- | --- |
| P09-R-01 | C1 existence+active; EP-01…03 | 01, 02, 03, 04, 05, 27, 28, 29, 30 | Inactive/no-record đã có fixture độc lập và run TC04/05 |
| P09-R-02 | C2; EP-04/05; B-05 | 01, 02, 03, 06, 23, 24, 25, 26 | B-05 chỉ symbolic; EXPIRED là probe xa hạn |
| P09-R-03 | C3; EP-06/07; B-01/02 | 01, 02, 03, 09, 10, 11, 12, 13, 14, 15, 16, 17 | Hai slice M chọn fixed; precision chưa được xác nhận |
| P09-R-04 | C4; EP-08…11 | 01, 02, 03, 07, 08, 31, 32 | Có missing/malformed/expired; identity mismatch còn Unknown |
| P09-R-05 | C5; EP-12/13; B-03/04/06 | 01, 02, 03, 18, 19, 20, 21, 22, 31 | Count không âm; lượt sau apply/checkout chưa có hợp đồng |
| P09-R-06 | percent; EP-14/21 | 02, 17 | TC-02 có số nguyên; TC-17 chờ rounding |
| P09-R-07 | fixed; EP-15/22 | 01, 03, 11, 12, 15, 16, 20, 23, 26 | Ba điểm nhận mã ở từng fixed slice, không bịa cap F |
| P09-R-08 | AND C1…C5; EP-23, D-01…09 | 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32 | Không test validation priority/exhaustive 2^5 |
| P09-R-09 | JSON d,F; EP-21/22 | 01, 02, 03, 11, 12, 15, 16, 17, 20, 23, 26 | Error schema và side effects chưa có oracle |

### Các target cụ thể
| Target | TC | Thiết kế và giới hạn |
| --- | --- | --- |
| EP-01…07 | 01…06,09…16,18…26 | Có code/số/ngày đại diện; active/state cần xác minh |
| EP-08 | Các ca JWT2 | JWT user2 đã được xác minh tại clock cố định cho các ca đã chạy |
| EP-09/10 | 07/08 | Missing header và literal malformed cụ thể; C5 Unknown |
| EP-11 | 32 | JWT ký đúng nhưng exp đã qua, kiểm chứng bằng jwt.verify; TC32 Fail |
| EP-12/13 | 01/03/18…22 | Count nguyên đã tạo và xác minh trong DB riêng theo từng ca |
| EP-14/15 | 02/17 và 01/03/11/12/15/16/20 | Hai công thức; TC-17 chưa có rounding oracle |
| EP-16…20 | 27…31 | Candidate Unknown, không nhập mẫu số EP đã xác nhận |
| EP-21/22/23 | 02 và 01/03; các negative | Ba output partitions; error format còn thiếu |
| B-01 | 09/10/11/12 | 499998/499999/500000/500001; δ=1 [A] |
| B-02 | 13/14/15/16 | 299998/299999/300000/300001; δ=1 [A] |
| B-03 | 01/18/19 | 0/1/2; fixture count đã xác minh cho toàn bộ các điểm của boundary này |
| B-04 | 03/20/21/22 | 0/1/2/3; fixture count đã xác minh cho toàn bộ các điểm của boundary này |
| B-05 | 26/23/24/25 | E−2ε/E−ε/E/E+ε; symbolic |
| B-06 | 03/20 | 0/1, edge miền count; không fixture âm |

Input EP và output EP đếm riêng, không cộng 23 lớp rồi gọi chúng là một partition disjoint. EP-08/11 đã có credential witness kiểm chứng tại clock cố định trong đợt API. Record coupon và count đã được đối chiếu trực tiếp trong database riêng trước mỗi request.

### Tử/mẫu có thể đếm lại
- **Rule linkage:** {R-01…09}/{R-01…09}=9/9 có test liên kết, chỉ là thiết kế. Không nghĩa mọi nhánh đều Ready; R-06 còn rounding, R-04 identity và R-02 clock chưa rõ.
- **Input EP có rule:** {EP-01…15}, planned 15/15. Đại diện nghiệp vụ cụ thể được mô tả cho {01…07,09,10,12…15}=13/15; 08/11 chỉ credential reference. Các state thuộc 14 ca API đã có executed witness trong run JSON; những ca chưa chạy vẫn giữ kế hoạch thiết kế. Candidate Unknown {16…20} có 5 ca exploratory, nằm ngoài mẫu số 15 nhưng được công khai.
- **Output EP:** {21,22,23}=3/3 được liên kết bằng số tiền nguyên hoặc oracle không áp mã; đây là thiết kế, không xác nhận schema lỗi đầy đủ. EP-21 tại T300001 chỉ planned rounding.
- **3-value boundary items:** mẫu số 21 theo registry B-01…06. Có 9/21 items số đếm không phụ thuộc giả định precision (B03:3 + B04:4 + B06:2), 8/21 tiền concrete conditional (B01:4+B02:4), 4/21 symbolic (B05). Nếu chỉ đếm probe có giá trị số đã chọn thì 17/21, trong đó 8 có điều kiện; không gọi 17/21 là BVA đã được xác nhận.
- **Boundary hoàn chỉnh theo tập chọn:** B03/B04/B06 có đủ items thiết kế không cần giả định tiền: 3/6. B01/B02 thêm 2/6 conditional; B05 còn 1/6 symbolic. B03/B04/B06 đã chạy đủ 9 items qua TC01/03/18/19/20/21/22, cả 7 ca đều Pass. B01/B02/B05 chưa chạy. Count âm loại theo universe ghi ngay từ đầu, không giảm mẫu số sau khi thấy kết quả.
- **2-value items:** 11 items, với 5/11 count (B03:2+B04:2+B06:1), 4/11 tiền conditional, 2/11 thời gian symbolic. Bộ 3-value đã ánh xạ toàn bộ tập này; không cộng 11 vào 21 vì items trùng.
- **Interaction/condition paths chọn trước:** {D-01…09}=9; mỗi domain có test plan tương ứng: D01→01/02/03, D02→04, D03→05, D04→06, D05→09/10/13/14, D06→07, D07→08, D08→18/19/21/22, D09→32. Planned 9/9; D06/07/09 có C5=?, không coi là full five-boolean witness. D10→31 exploratory ngoài mẫu số 9; không tuyên bố MC/DC hay exhaustive combinations.
- **Readiness:** Ready 14/32={01…08,18…22,32}; Blocked 0/32; Needs Clarification 18/32={09…17,23…31}.
- **Status:** Executed 14/32; Pass 10/14 ca đã chạy; Fail 4/14; Not Run 18/32. Fail={02,07,08,32}. Không lấy 10/32 làm pass rate của nhóm đã chạy.

Phân loại kind: EP-Valid=3, EP-Invalid=6, BVA=13, BVA-Symbolic=4, Unresolved=1, Exploratory=5, tổng32. Nhóm 27…31 tách 5 exploratory; TC-17 unresolved rounding; TC-23…26 symbolic. 23 ca còn lại định nghĩa dữ liệu nghiệp vụ bằng số/chuỗi nhưng vẫn dùng credential/state fixture. Đếm kind không thay thế đếm EP/BVA targets.

### Gap và hướng hoàn thiện
Ưu tiên Q-01 (precision/rounding) và Q-02 (clock/E/ε): chúng quyết định có thể instantiate đầy đủ biên hay không. Q-03 đã giải quyết cho 14 ca bằng fixture độc lập, clock tiến trình và credentials được kiểm chứng; không tự giải quyết Q-01/Q-02 về precision và thời điểm sát hạn. Q-04 làm rõ JWT/body identity; Q-05 làm rõ input normalization; Q-06 xác định error contract nếu muốn assert chi tiết; Q-07 xác định side effects và chuyển trạng thái lượt.

Không thiết kế min/max tổng, giá tối đa, length code, negative-total, null/type và F cap khi thiếu quy tắc; ghi chúng là chưa phân tích/chưa rõ, không âm thầm coi valid hoặc invalid. Không tạo fixture uses âm, không coi thiếu quyền setup là Not Feasible. Chưa kiểm thử hủy đơn, đồng thời, retry, ghi lượt sau checkout hay giao diện mobile vì ngoài phần domain FR-09 này.


### Bằng chứng thực thi

[14 run JSON](test_cases.md) nối từng TC đến fixture, request, response, assertion và verdict. Các ca coupon có ID riêng nên không tính trùng nhóm 22 experiment bổ sung. Không kiểm thử checkout UI hoặc Mobile tại đây.


## Log thực thi API theo test case

Các JSON dưới đây là bằng chứng của từng ca; token và mật khẩu không được lưu. Chỉ dùng database cô lập.

### RUN-P09-TC-01

```json
{
  "tcId": "P09-TC-01",
  "id": "API-SUITE-P09-TC-01",
  "time": "2026-10-21T04:58:59.488Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "valid JWT user2",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 6,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 8,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 9,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 5,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 7,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 0
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "BIGBUY",
    "total_amount": 600000,
    "user_id": 2
  },
  "expected": {
    "discount_amount": 50000,
    "final_amount": 550000
  },
  "response": {
    "status": 200,
    "data": {
      "success": true,
      "coupon_id": 6,
      "discount_amount": 50000,
      "final_amount": 550000,
      "message": "Áp dụng thành công! Giảm 50,000 ₫"
    }
  },
  "assertions": {
    "accepted": true,
    "discountCorrect": true,
    "finalCorrect": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; failed assertions=none",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```

### RUN-P09-TC-02

```json
{
  "tcId": "P09-TC-02",
  "id": "API-SUITE-P09-TC-02",
  "time": "2026-10-21T04:58:59.509Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "valid JWT user2",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 11,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 13,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 14,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 10,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 12,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 0
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "SAVE10",
    "total_amount": 500000,
    "user_id": 2
  },
  "expected": {
    "discount_amount": 50000,
    "final_amount": 450000
  },
  "response": {
    "status": 200,
    "data": {
      "success": true,
      "coupon_id": 10,
      "discount_amount": -4500000,
      "final_amount": 5000000,
      "message": "Áp dụng thành công! Giảm 10%"
    }
  },
  "assertions": {
    "accepted": true,
    "discountCorrect": false,
    "finalCorrect": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; failed assertions=discountCorrect,finalCorrect",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```

### RUN-P09-TC-03

```json
{
  "tcId": "P09-TC-03",
  "id": "API-SUITE-P09-TC-03",
  "time": "2026-10-21T04:58:59.525Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "valid JWT user2",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 16,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 18,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 19,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 15,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 17,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 0
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "VIP100",
    "total_amount": 400000,
    "user_id": 2
  },
  "expected": {
    "discount_amount": 100000,
    "final_amount": 300000
  },
  "response": {
    "status": 200,
    "data": {
      "success": true,
      "coupon_id": 17,
      "discount_amount": 100000,
      "final_amount": 300000,
      "message": "Áp dụng thành công! Giảm 100,000 ₫"
    }
  },
  "assertions": {
    "accepted": true,
    "discountCorrect": true,
    "finalCorrect": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; failed assertions=none",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```

### RUN-P09-TC-04

```json
{
  "tcId": "P09-TC-04",
  "id": "API-SUITE-P09-TC-04",
  "time": "2026-10-21T04:58:59.541Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "valid JWT user2",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 21,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 23,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 24,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 20,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 22,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 0
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "NO_SUCH_P09",
    "total_amount": 600000,
    "user_id": 2
  },
  "expected": "Không áp dụng coupon vì điều kiện mục tiêu không thỏa.",
  "response": {
    "status": 404,
    "data": {
      "error": "Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa"
    }
  },
  "assertions": {
    "notApplied": true
  },
  "verdict": "Pass",
  "actual": "HTTP 404; failed assertions=none",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```

### RUN-P09-TC-05

```json
{
  "tcId": "P09-TC-05",
  "id": "API-SUITE-P09-TC-05",
  "time": "2026-10-21T04:58:59.558Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "valid JWT user2",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 26,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 28,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 29,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 25,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 27,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 0
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "INACTIVE09",
    "total_amount": 600000,
    "user_id": 2
  },
  "expected": "Không áp dụng coupon vì điều kiện mục tiêu không thỏa.",
  "response": {
    "status": 404,
    "data": {
      "error": "Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa"
    }
  },
  "assertions": {
    "notApplied": true
  },
  "verdict": "Pass",
  "actual": "HTTP 404; failed assertions=none",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```

### RUN-P09-TC-06

```json
{
  "tcId": "P09-TC-06",
  "id": "API-SUITE-P09-TC-06",
  "time": "2026-10-21T04:58:59.573Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "valid JWT user2",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 31,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 33,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 34,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 30,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 32,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 0
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "EXPIRED",
    "total_amount": 600000,
    "user_id": 2
  },
  "expected": "Không áp dụng coupon vì điều kiện mục tiêu không thỏa.",
  "response": {
    "status": 400,
    "data": {
      "error": "Mã giảm giá đã hết hạn"
    }
  },
  "assertions": {
    "notApplied": true
  },
  "verdict": "Pass",
  "actual": "HTTP 400; failed assertions=none",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```

### RUN-P09-TC-07

```json
{
  "tcId": "P09-TC-07",
  "id": "API-SUITE-P09-TC-07",
  "time": "2026-10-21T04:58:59.587Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "missing",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 36,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 38,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 39,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 35,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 37,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 0
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "BIGBUY",
    "total_amount": 600000,
    "user_id": 2
  },
  "expected": "Không áp dụng coupon vì điều kiện mục tiêu không thỏa.",
  "response": {
    "status": 200,
    "data": {
      "success": true,
      "coupon_id": 36,
      "discount_amount": 50000,
      "final_amount": 550000,
      "message": "Áp dụng thành công! Giảm 50,000 ₫"
    }
  },
  "assertions": {
    "notApplied": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; failed assertions=notApplied",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```

### RUN-P09-TC-08

```json
{
  "tcId": "P09-TC-08",
  "id": "API-SUITE-P09-TC-08",
  "time": "2026-10-21T04:58:59.606Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "malformed",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 41,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 43,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 44,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 40,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 42,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 0
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "BIGBUY",
    "total_amount": 600000,
    "user_id": 2
  },
  "expected": "Không áp dụng coupon vì điều kiện mục tiêu không thỏa.",
  "response": {
    "status": 200,
    "data": {
      "success": true,
      "coupon_id": 41,
      "discount_amount": 50000,
      "final_amount": 550000,
      "message": "Áp dụng thành công! Giảm 50,000 ₫"
    }
  },
  "assertions": {
    "notApplied": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; failed assertions=notApplied",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```

### RUN-P09-TC-18

```json
{
  "tcId": "P09-TC-18",
  "id": "API-SUITE-P09-TC-18",
  "time": "2026-10-21T04:58:59.624Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "valid JWT user2",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 46,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 48,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 49,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 45,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 47,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [
      {
        "coupon_id": 46,
        "user_id": 2,
        "count": 1
      }
    ],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 1
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "BIGBUY",
    "total_amount": 600000,
    "user_id": 2
  },
  "expected": "Không áp dụng coupon vì điều kiện mục tiêu không thỏa.",
  "response": {
    "status": 400,
    "data": {
      "error": "Bạn đã sử dụng mã này 1 lần (đã đạt giới hạn)"
    }
  },
  "assertions": {
    "notApplied": true
  },
  "verdict": "Pass",
  "actual": "HTTP 400; failed assertions=none",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```

### RUN-P09-TC-19

```json
{
  "tcId": "P09-TC-19",
  "id": "API-SUITE-P09-TC-19",
  "time": "2026-10-21T04:58:59.647Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "valid JWT user2",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 51,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 53,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 54,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 50,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 52,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [
      {
        "coupon_id": 51,
        "user_id": 2,
        "count": 2
      }
    ],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 2
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "BIGBUY",
    "total_amount": 600000,
    "user_id": 2
  },
  "expected": "Không áp dụng coupon vì điều kiện mục tiêu không thỏa.",
  "response": {
    "status": 400,
    "data": {
      "error": "Bạn đã sử dụng mã này 1 lần (đã đạt giới hạn)"
    }
  },
  "assertions": {
    "notApplied": true
  },
  "verdict": "Pass",
  "actual": "HTTP 400; failed assertions=none",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```

### RUN-P09-TC-20

```json
{
  "tcId": "P09-TC-20",
  "id": "API-SUITE-P09-TC-20",
  "time": "2026-10-21T04:58:59.664Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "valid JWT user2",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 56,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 58,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 59,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 55,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 57,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [
      {
        "coupon_id": 57,
        "user_id": 2,
        "count": 1
      }
    ],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 1
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "VIP100",
    "total_amount": 400000,
    "user_id": 2
  },
  "expected": {
    "discount_amount": 100000,
    "final_amount": 300000
  },
  "response": {
    "status": 200,
    "data": {
      "success": true,
      "coupon_id": 57,
      "discount_amount": 100000,
      "final_amount": 300000,
      "message": "Áp dụng thành công! Giảm 100,000 ₫"
    }
  },
  "assertions": {
    "accepted": true,
    "discountCorrect": true,
    "finalCorrect": true
  },
  "verdict": "Pass",
  "actual": "HTTP 200; failed assertions=none",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```

### RUN-P09-TC-21

```json
{
  "tcId": "P09-TC-21",
  "id": "API-SUITE-P09-TC-21",
  "time": "2026-10-21T04:58:59.681Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "valid JWT user2",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 61,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 63,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 64,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 60,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 62,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [
      {
        "coupon_id": 62,
        "user_id": 2,
        "count": 2
      }
    ],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 2
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "VIP100",
    "total_amount": 400000,
    "user_id": 2
  },
  "expected": "Không áp dụng coupon vì điều kiện mục tiêu không thỏa.",
  "response": {
    "status": 400,
    "data": {
      "error": "Bạn đã sử dụng mã này 2 lần (đã đạt giới hạn)"
    }
  },
  "assertions": {
    "notApplied": true
  },
  "verdict": "Pass",
  "actual": "HTTP 400; failed assertions=none",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```

### RUN-P09-TC-22

```json
{
  "tcId": "P09-TC-22",
  "id": "API-SUITE-P09-TC-22",
  "time": "2026-10-21T04:58:59.702Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "valid JWT user2",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 66,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 68,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 69,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 65,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 67,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [
      {
        "coupon_id": 67,
        "user_id": 2,
        "count": 3
      }
    ],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 3
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "VIP100",
    "total_amount": 400000,
    "user_id": 2
  },
  "expected": "Không áp dụng coupon vì điều kiện mục tiêu không thỏa.",
  "response": {
    "status": 400,
    "data": {
      "error": "Bạn đã sử dụng mã này 2 lần (đã đạt giới hạn)"
    }
  },
  "assertions": {
    "notApplied": true
  },
  "verdict": "Pass",
  "actual": "HTTP 400; failed assertions=none",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```

### RUN-P09-TC-32

```json
{
  "tcId": "P09-TC-32",
  "id": "API-SUITE-P09-TC-32",
  "time": "2026-10-21T04:58:59.715Z",
  "executor": "Codex Node API runner",
  "layer": "API isolated backend copy",
  "baseUrl": "http://127.0.0.1:13093",
  "clock": "2026-06-15T12:00:00Z",
  "clockScope": "Date constructor and Date.now overridden in child process only; system clock untouched; SQLite CURRENT_TIMESTAMP not used as an oracle.",
  "auth": "expired",
  "credentialValidation": {
    "identity": 2,
    "validTokenVerified": true,
    "expiredTokenVerified": true,
    "tokensRedacted": true
  },
  "fixture": {
    "coupons": [
      {
        "id": 71,
        "code": "BIGBUY",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 73,
        "code": "EXPIRED",
        "type": "percent",
        "discount_value": 20,
        "min_order_amount": 100000,
        "expired_at": "2020-01-01",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 74,
        "code": "INACTIVE09",
        "type": "fixed",
        "discount_value": 50000,
        "min_order_amount": 500000,
        "expired_at": "2099-12-31",
        "is_active": 0,
        "max_uses_per_user": 1
      },
      {
        "id": 70,
        "code": "SAVE10",
        "type": "percent",
        "discount_value": 10,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 1
      },
      {
        "id": 72,
        "code": "VIP100",
        "type": "fixed",
        "discount_value": 100000,
        "min_order_amount": 300000,
        "expired_at": "2099-12-31",
        "is_active": 1,
        "max_uses_per_user": 2
      }
    ],
    "usage": [],
    "user": {
      "id": 2,
      "email": "test@eshop.com"
    },
    "targetUsage": 0
  },
  "method": "POST",
  "url": "/api/apply-coupon",
  "input": {
    "code": "BIGBUY",
    "total_amount": 600000,
    "user_id": 2
  },
  "expected": "Không áp dụng coupon vì điều kiện mục tiêu không thỏa.",
  "response": {
    "status": 200,
    "data": {
      "success": true,
      "coupon_id": 71,
      "discount_amount": 50000,
      "final_amount": 550000,
      "message": "Áp dụng thành công! Giảm 50,000 ₫"
    }
  },
  "assertions": {
    "notApplied": false
  },
  "verdict": "Fail",
  "actual": "HTTP 200; failed assertions=notApplied",
  "scope": "Exact API card at fixed design clock; no UI checkout, coupon-usage call or unspecified side-effect assertion."
}
```
