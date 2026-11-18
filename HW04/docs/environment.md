# Môi trường Kiểm thử (Test Environment)

## 1. Thông tin Hệ thống & Công cụ

| Thuộc tính | Giá trị thực tế |
| --- | --- |
| SUT repository (upstream) | `https://github.com/ttbhanh/eshop-sut` |
| Fork / Origin repository | `https://github.com/Jinn-645/eshop-sut` |
| SUT commit thực tế (`HEAD`) | `5efdc462dea864d0f6bd619c998ffdfb0938fdd1` |
| Đường dẫn SUT local | `D:\HCM Ú\Năm 4\Testing\23120393_HW04_AI_Automation` |
| Thay đổi mã nguồn SUT | **Không sửa bất kỳ dòng code nào của SUT** (chỉ chạy `npm install` và `node database.js` để khởi tạo dữ liệu mẫu `backend/database.sqlite`) |
| Hệ điều hành | Microsoft Windows 11 Home Single Language 64-bit (Build `10.0.26200`) |
| Node.js / npm | Node.js `v24.15.0` / npm `11.12.1` |
| Framework Automation | `@playwright/test` `1.65.1`, TypeScript `7.0.2`, `dotenv` `18.0.10` |
| Browser Engines đã cài đặt | **Chromium** `159.0.8154.6` (`chromium-1255`), **Firefox** `159.0` (`firefox-1572`), **WebKit** `27.2` (`webkit-2388`) |

---

## 2. Phân hệ SUT & Cổng chạy (Đã xác minh HTTP 200 OK)

| Phân hệ | Thư mục | Lệnh khởi chạy | URL Runtime | Cổng | Trạng thái kiểm tra |
| --- | --- | --- | --- | --- | --- |
| Backend API (Express + SQLite) | `backend/` | `node server.js` | `http://localhost:3000` | `3000` | `200 OK` (`GET /api/products`) |
| Frontend Web — User (React + Vite) | `frontend-web/` | `npm run dev -- --port 5173 --strictPort` | `http://localhost:5173` | `5173` | `200 OK` (`GET /`) |
| Frontend Admin (React + Vite) | `frontend-admin/` | `npm run dev` | `http://localhost:5174` | `5174` | `200 OK` (`GET /`, `strictPort: true`) |

---

## 3. Dữ liệu Seed mặc định từ `backend/database.js`

### 3.1. Tài khoản mặc định (`users`)
| ID | Họ tên (`name`) | Email (`email`) | Mật khẩu (`password`) | Quyền (`role`) | Ghi chú |
| --- | --- | --- | --- | --- | --- |
| `1` | `Admin User` | `admin@eshop.com` | `Admin123!` | `admin` | **Lưu ý:** Tài liệu `setup_guide.md` ghi mật khẩu là `admin123`, nhưng thực tế trong `backend/database.js` (dòng 92) mật khẩu seed là `Admin123!` (đã xác minh qua `POST /api/login`). |
| `2` | `Test User` | `test@eshop.com` | `Test1234!` | `user` | Tài khoản khách hàng mặc định (dòng 93 `backend/database.js`), ban đầu `shipping_address = NULL`, `phone = NULL`. |

### 3.2. Danh mục mặc định (`categories`)
| ID | Tên danh mục (`name`) |
| --- | --- |
| `1` | `Điện thoại` |
| `2` | `Laptop` |
| `3` | `Phụ kiện` |

### 3.3. Sản phẩm mặc định (`products`)
| ID | Tên sản phẩm (`name`) | Giá (`price` - VNĐ) | Danh mục (`category_id`) | Mô tả (`description`) |
| --- | --- | --- | --- | --- |
| `1` | `iPhone 15 Pro Max` | `30,000,000` | `1` (Điện thoại) | Điện thoại cao cấp của Apple |
| `2` | `Samsung Galaxy S24 Ultra` | `28,000,000` | `1` (Điện thoại) | Màn hình hiển thị xuất sắc, camera siêu zoom |
| `3` | `MacBook Pro M3` | `45,000,000` | `2` (Laptop) | Laptop chuyên nghiệp mạnh mẽ |
| `4` | `Tai nghe AirPods Pro 2` | `6,000,000` | `3` (Phụ kiện) | Chống ồn chủ động xuất sắc |
| `5` | `Bàn phím cơ Keychron Q1` | `4,000,000` | `3` (Phụ kiện) | Gõ cực sướng, thiết kế kim loại |

### 3.4. Mã giảm giá mặc định (`coupons`)
| ID | Mã (`code`) | Loại (`type`) | Giá trị giảm (`discount_value`) | Đơn tối thiểu (`min_order_amount`) | Hạn dùng (`expired_at`) | Kích hoạt (`is_active`) | Giới hạn/user (`max_uses_per_user`) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `1` | `SAVE10` | `percent` | `10` (10%) | `300,000` | `2099-12-31` | `1` | `1` |
| `2` | `BIGBUY` | `fixed` | `50,000` | `500,000` | `2099-12-31` | `1` | `1` |
| `3` | `VIP100` | `fixed` | `100,000` | `300,000` | `2099-12-31` | `1` | `2` |
| `4` | `EXPIRED` | `percent` | `20` (20%) | `100,000` | `2020-01-01` | `1` | `1` |

---

## 4. Nguồn Test Design HW02
- Thư mục tham chiếu thiết kế ca kiểm thử gốc: `D:\HCM Ú\Năm 4\Testing\23120393_HW02_AI_support_archive_20261021_1215\features`

## 5. Cách khởi động SUT & Reset dữ liệu
1. **Reset / Seed Database:**
   - Chạy `node database.js` trong `backend/` (hoặc `npm run sut:seed` từ `HW04/`).
   - *Lưu ý kỹ thuật:* `backend/server.js` nạp `require("./database")` khi khởi động nên mỗi lần restart `node server.js`, database SQLite cũng tự động được drop và seed lại trạng thái gốc; ngoài ra giỏ hàng `userCarts` đang lưu in-memory trong tiến trình `server.js`.
2. **Khởi động 3 server SUT:**
   - Terminal 1: `cd backend && node server.js`
   - Terminal 2: `cd frontend-web && npm run dev -- --port 5173 --strictPort`
   - Terminal 3: `cd frontend-admin && npm run dev`
