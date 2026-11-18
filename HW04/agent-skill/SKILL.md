---
name: hw04-automation-workflow
description: Thiết kế, triển khai và review kiểm thử Playwright data-driven cho một feature EShop mới hoặc khi mở rộng coverage hiện có. Dùng khi cần chuyển yêu cầu thành dữ liệu test ngoài, fixture cô lập, assertion nhiều tầng và HTML report trên Chromium, Firefox, WebKit.
---

# Tự động hóa một feature EShop

Làm việc từ thư mục HW04. Xác định mã feature, giao diện Web hay Admin, nguồn yêu cầu nghiệp vụ, StudentID và môi trường test. Đầu ra gồm data, Page Object, fixture cần thiết, spec, ba HTML report và kết luận review có thể truy về từng TC. Các đường dẫn dự án bên dưới tính từ HW04.

## Pha 1 — Từ yêu cầu đến tập dữ liệu

1. Đối chiếu SRS, TC cũ và docs/test-case-mapping.md. Mở route/component trong ../frontend-web/src hoặc ../frontend-admin/src, tìm handler sự kiện và theo request tới ../backend/server.js. Kiểm tra bảng hoặc API đọc lại trạng thái. Ghi đường dẫn nguồn, điều kiện đầu, hành động, thời điểm UI cập nhật và trạng thái bền vững cần kiểm tra.
2. Chọn các ca có thể đi qua UI thực và có kết quả quan sát được. Ghi lý do với ca trùng, thiếu UI hoặc còn mâu thuẫn đặc tả. Dùng đặc tả để xác định expected ngay cả khi mã hiện tại xử lý khác. Ví dụ BIGBUY tại đúng 500.000 ₫ là ca biên chấp nhận nếu yêu cầu quy định tổng ≥ mức tối thiểu.
3. Tạo data/<feature>.json với ít nhất 12 TC khác nhau và đủ positive, negative, edge. Tách lớp tương đương theo quy tắc nghiệp vụ. Với một biên bao gồm, chọn giá trị ngay dưới, đúng biên và ngay trên. Cố định các điều kiện còn lại để quy được nguyên nhân. Ghi rõ nếu một dữ liệu vi phạm thêm quy tắc khác.
4. Kiểm tra bằng [JSON Schema](references/cases.schema.json) và kiểm riêng tính duy nhất của tcId. Ví dụ hoàn chỉnh đã dùng trong dự án nằm ở data/fr04-profile.json. Nếu dùng CSV, ánh xạ theo cùng tên cột, parse các cột object dưới dạng JSON và chuyển status về số hoặc null trước khi validate. Giữ nguyên chuỗi có số 0 đầu, khoảng trắng và ô trống khi chúng là dữ liệu thử. Với runner HW04 hiện tại, xuất bản JSON chuẩn hóa vì bộ tổng hợp đọc data/<feature>.json.

**Điểm kiểm tra:** mỗi dòng có ID, tham chiếu yêu cầu hoặc TC, precondition dựng được, input và expected độc lập. null ở expectedApiStatus có nghĩa thao tác bị chặn trước request. Chỉ chấp nhận nhiều kết quả khi đặc tả cho phép và từng nhánh có assertion tương ứng.

## Pha 2 — Page Object và fixture

1. Đặt Page Object vào pages/<feature>.page.ts. Tìm theo role + accessible name, label liên kết thật hoặc test ID ổn định. Nếu label thiếu liên kết, giới hạn locator trong form có nút đúng tên rồi dùng thuộc tính ổn định. Với bảng, tìm dòng theo ID hoặc tên fixture duy nhất rồi truy cập control trong dòng đó. Tham khảo [Page Object tìm sản phẩm](references/catalog-search.page.ts).
2. Tách thao tác và dữ liệu quan sát khỏi quyết định pass/fail nghiệp vụ. Chờ form sẵn sàng trước khi điền. Với số tiền, kiểm tra giá trị thật bằng toHaveValue trước khi submit. Khởi tạo bộ chờ response trước click, lọc đúng method, path, tham số hoặc ID. Với submit bị native validation chặn, kiểm tra validity, sự kiện request và trạng thái sau thao tác mà không chờ vô hạn một response.
3. Mở fixtures/test-fixtures.ts và tái sử dụng test mở rộng cùng createScopedUser khi phù hợp. Dùng browser context mới cho mỗi TC. Tạo tài nguyên riêng theo run, browser, worker và TC; giữ ID ngay sau khi tạo. Các ca kiểm tra giới hạn lượt dùng cần seed đúng số lượt cho chính user đó. Với cập nhật bản ghi, lưu snapshot ban đầu và tạo một bản ghi đối chứng.
4. Trong teardown của fixture hoặc finally, dọn đúng các ID đã tạo kể cả khi assert fail. Nếu setup tạo nhiều tài nguyên, đăng ký cleanup ngay sau từng lần thành công. Helper cleanupNewProductsSince dựa trên chênh lệch toàn bảng có thể xóa dữ liệu của worker khác. Khi chưa cô lập được tài nguyên dùng chung, chạy tuần tự với một worker.

## Pha 3 — Sinh spec và kiểm chứng nhiều tầng

Import test/expect từ fixtures/test-fixtures.ts. Đọc data một lần khi khai báo suite, đăng ký một test cho mỗi dòng, đặt tcId ở đầu title. Chia bước Arrange → Act → Assert, đính kèm expected/actual cần thiết trước cleanup. Chỉ lấy trường cần kiểm chứng trong bằng chứng API để tránh ghi thông tin đăng nhập.

| Tầng | Cách kiểm tra | Bài học từ EShop |
|---|---|---|
| UI | Dùng expect(locator).toHaveText hoặc toBeVisible sau thao tác. Với số tiền, chuẩn hóa cách hiển thị tiền tệ và so sánh giá trị số. | FR09 cần kiểm tra cả khoản giảm lẫn tổng phải trả dù UI đã báo áp mã thành công. |
| DOM/Form | Kiểm tra toBeDisabled(), toHaveValue() hoặc evaluate trên validity.valueMissing. | FR04 cần đọc validity trước khi reload và xác minh dữ liệu thực tế vừa nhập. |
| API | Với request dự kiến có gửi, kiểm tra đúng response.status() và các trường nghiệp vụ của body. | HTTP 200 cùng sai số tiền vẫn là fail. Nếu form chặn submit, đặt listener trước thao tác và đối chiếu thêm dữ liệu không đổi. |
| Persistence | Reload, đợi UI sẵn sàng, đọc lại qua GET hoặc SQLite bằng ID fixture rồi so với expected. | FR15 cần so cả A và B trước lẫn sau reload. Sai tên tạm thời trên UI có thể biến mất sau F5. |

Áp dụng tối thiểu ba mẫu assertion trong spec. Với thao tác ghi, kiểm tra cả trạng thái lưu và dữ liệu đối chứng khi có. Với thao tác chỉ đọc, xác nhận kết quả sau tải lại hoặc chạy lại cùng điều kiện nếu URL không lưu bộ lọc. Dùng hard assertion cho điều kiện đầu; chỉ dùng soft assertion để thu thêm bằng chứng sau khi điều kiện đầu đã đúng.

## Pha 4 — Chạy ma trận, kiểm report và Human Review

1. Kiểm tra URL Web/Admin/API trong .env và browser binaries của Playwright. Từ HW04 chạy npm run typecheck, sau đó npx playwright test tests/<feature>.spec.ts --list. Đối chiếu số ID duy nhất với data và số lượt được thu thập trên ba project.
2. scripts/run-matrix.ps1 và scripts/summarize-matrix.cjs hiện liệt kê ba feature cố định. Khi tích hợp feature mới, cập nhật cả hai danh sách hoặc dùng chung một danh sách; giữ các feature cũ nếu cần chạy lại cả ma trận. Với StudentID khác, đổi giá trị trong runner và nhãn đối chiếu trong bộ kiểm HTML. Kiểm tra danh sách ca skip và ghi rõ lý do.
3. Chạy pwsh -File scripts/run-matrix.ps1. Mỗi cặp feature/browser có một tiến trình, một worker, thư mục HTML và kết quả riêng. Truyền STUDENT_ID, RUN_TIMESTAMP dạng ISO 8601 có múi giờ, PLAYWRIGHT_HTML_OUTPUT_DIR, PLAYWRIGHT_RESULTS_DIR và MATRIX_JSON như runner. Dùng đường dẫn tuyệt đối cho reporter. Giữ screenshot lúc fail, tách log lớn và đo dung lượng trước khi nộp.
4. Mở mỗi index.html bằng Chromium. Kiểm tra banner hiển thị đúng “Run by: {StudentID}”, timestamp parse được, có múi giờ và khớp lượt chạy. Đối chiếu project, TC, pass/fail/skip, mã thoát và duration của JSON gốc với manifest. Nếu một browser thiếu kết quả hoặc banner sai, ghi đợt chạy chưa hoàn tất. Mã thoát 1 của bộ tổng hợp có thể là ma trận hoàn tất có TC fail; đọc status trong execution-summary.json.
5. Điền [checklist Human Review](references/human-review.md). Với lỗi chưa rõ, chạy lại riêng đúng project/TC vào thư mục chẩn đoán mới. Giữ thống kê lần đầu. Báo lỗi SUT khi dữ liệu đầu vào đúng và bằng chứng cho thấy hành vi trái yêu cầu. Gộp các TC cùng nguyên nhân, giữ liên kết đến từng lượt fail, ghi rõ ảnh được chụp trước hay sau reload.
