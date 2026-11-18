# AI #11 — Đóng gói workflow Playwright thành Agent Skill

**Thời điểm ghi log:** 2026-11-18T11:50:20+07:00 · **Công cụ:** Codex.

**Yêu cầu của người dùng:** xây dựng Agent Skill tái sử dụng quy trình data-driven multi-browser cho feature EShop mới, gồm bốn pha, schema dữ liệu ngoài, Page Object, checklist Human Review và nhật ký #11.

**Kết quả:** [SKILL.md](../../agent-skill/SKILL.md) hướng dẫn từ khảo sát UI/API đến triage. Các mẫu dùng lại cấu trúc dữ liệu của FR04, FR09, FR15. Page Object minh họa dùng chức năng tìm kiếm sản phẩm trên Web. Checklist đưa vào các trường hợp WebKit đọc form chưa sẵn sàng và đọc dòng đang bị xóa.

| Kiểm tra | Kết quả |
|---|---|
| quick_validate.py HW04/agent-skill | Exit 0, frontmatter hợp lệ |
| JSON Schema Draft 2020-12 | Kiểm tra schema và toàn bộ 42 dòng (15 + 13 + 14), ID duy nhất trong từng feature. Schema từ chối bộ 11 dòng và bộ chỉ có positive. |
| TypeScript strict, noEmit trên Page Object mẫu | Exit 0 |
| Smoke qua UI tìm Laptop, đối chiếu GET theo query | Chromium, Firefox, WebKit đều trả HTTP 200 và mảng JSON. Đây là smoke của mẫu, tách khỏi số liệu ma trận #10. |

[Bằng chứng kiểm tra](../runs/skill-review-11/). Khi dùng cho feature mới, reviewer cần xác nhận oracle nghiệp vụ, điều kiện seed và danh sách feature trong runner lẫn bộ tổng hợp.
