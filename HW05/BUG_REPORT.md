# Báo cáo lỗi phát hiện qua Kiểm thử Hiệu năng (HW05)

**Sinh viên:** Lục Hoàng Tuấn · **MSSV:** 23120393  
**Hệ thống kiểm thử (SUT):** EShop Backend API (`http://localhost:3000`)  
**Công cụ kiểm thử:** Apache JMeter 5.6.3

Trong các lần chạy chính thức của 4 kịch bản **Load** (`50 VU`), **Stress** (`100 → 1.000 VU`), **Spike** (`20 → 300 → 20 VU`) và **Soak** (`500 VU` trong 15 phút giữ tải), hệ thống ghi nhận **`0` lỗi hạ tầng / quá tải** (`0` HTTP `5xx`, `0` timeout, `0` `SQLITE_BUSY`). Toàn bộ các sample thất bại đều nằm tại bước `07 POST /api/apply-coupon` và bắt nguồn từ **2 lỗi chức năng có sẵn trong mã nguồn SUT** đã được giữ nguyên assertion đúng nghiệp vụ để phát hiện. Bằng chứng từ HW05 đã được bổ sung trực tiếp vào 2 GitHub Issues tương ứng:

---

## BUG-01 · Công thức giảm giá theo phần trăm tính sai làm thành tiền tăng gấp nhiều lần

- **GitHub Issue (kèm comment bằng chứng HW05):** [#40 — Sai công thức giảm phần trăm](https://github.com/tthphat/eshop-sut/issues/40#issuecomment-7307031247)
- **Endpoint:** `POST /api/apply-coupon` (`eshop-sut/backend/server.js:400, 420`)
- **Mức độ nghiêm trọng:** Cao (sai lệch nghiêm trọng số tiền thanh toán)
- **Tần suất xuất hiện trong HW05:**
  - Load (`load_20261201_152516.jtl` & `load_20261130_233712.jtl`): `282` sample fail
  - Spike (`spike_20261201_145435.jtl`): `1.281` sample fail
  - Stress (`stress_20261130_235723.jtl`): `7.477` sample fail
  - Soak (`soak_20261201_154330.jtl`): `16.029` sample fail

### Các bước tái hiện
1. Khởi động backend `server.js` và chạy `scripts/seed.js` để tạo dữ liệu mẫu.
2. Gửi request `POST http://localhost:3000/api/apply-coupon` với body JSON:
   ```json
   {
     "code": "SAVE10",
     "total_amount": 400000,
     "user_id": 3
   }
   ```
   *(Hoặc mã `PCT_001` với `total_amount = 500000`).*

### Kết quả kỳ vọng vs. Thực tế
- **Kỳ vọng:** Mã `SAVE10` (`percent`, `discount_value = 10`) giảm 10% trên đơn `400.000 ₫` → `discount_amount = 40000`, `final_amount = 360000` (`HTTP 200`).
- **Thực tế:** Code tại `server.js:400, 420` viết `Math.floor(total_amount * (1 - coupon.discount_value))` thay vì `total_amount * coupon.discount_value / 100`, trả về `discount_amount = -3600000` và `final_amount = 4000000` (tăng gấp 10 lần tổng tiền ban đầu).

### Trích dẫn dòng JTL thực tế (`results/stress_20261130_235723.jtl`)
```csv
1796057851820,2,07 POST /api/apply-coupon,200,OK,"Step 1 (+100 VU -> 100 total, users 1-100) 1-5",text,false,"Case [valid_percent] expected discount=40000, final=360000 but got discount=-3600000, final=4000000",396,265,22,22,http://localhost:3000/api/apply-coupon,2,0,0
```

---

## BUG-02 · Từ chối áp dụng mã giảm giá khi giá trị đơn hàng bằng đúng mức tối thiểu

- **GitHub Issue (kèm comment bằng chứng HW05):** [#41 — Từ chối đơn bằng ngưỡng tối thiểu](https://github.com/tthphat/eshop-sut/issues/41#issuecomment-7307069001)
- **Endpoint:** `POST /api/apply-coupon` (`eshop-sut/backend/server.js:379`)
- **Mức độ nghiêm trọng:** Trung bình (lỗi điều kiện biên `>` thay vì `>=`)
- **Tần suất xuất hiện trong HW05:**
  - Load (`load_20261201_152516.jtl` & `load_20261130_233712.jtl`): `141` sample fail
  - Spike (`spike_20261201_145435.jtl`): `640` sample fail
  - Stress (`stress_20261130_235723.jtl`): `3.739` sample fail
  - Soak (`soak_20261201_154330.jtl`): `8.014` sample fail

### Các bước tái hiện
1. Gửi request `POST http://localhost:3000/api/apply-coupon` với mã `SAVE10` (`min_order_amount = 300000`) ngay tại giá trị biên `total_amount = 300000`:
   ```json
   {
     "code": "SAVE10",
     "total_amount": 300000,
     "user_id": 3
   }
   ```

### Kết quả kỳ vọng vs. Thực tế
- **Kỳ vọng (theo giả định nghiệp vụ áp dụng từ mức tối thiểu trở lên `>= min_order_amount`):** Đơn hàng `300.000 ₫` đủ điều kiện tối thiểu `300.000 ₫`, trả về `HTTP 200` với `discount_amount = 30000`, `final_amount = 270000`.
- **Thực tế:** Code tại `server.js:379` kiểm tra `if (total_amount < coupon.min_order_amount)` bị viết ngược nhánh thành `if (total_amount <= coupon.min_order_amount)` / thiếu dấu `=`, dẫn tới trả về `HTTP 400 Bad Request` với thông báo `{"error":"Đơn hàng chưa đủ giá trị tối thiểu 300,000 ₫ để áp dụng mã này"}`.

### Trích dẫn dòng JTL thực tế (`results/stress_20261130_235723.jtl`)
```csv
1796057852305,1,07 POST /api/apply-coupon,400,Bad Request,"Step 1 (+100 VU -> 100 total, users 1-100) 1-7",text,false,"Case [min_amount_boundary] expected HTTP 200 but got 400 | body: {""error"":""Đơn hàng chưa đủ giá trị tối thiểu 300,000 ₫ để áp dụng mã này""}",374,265,24,24,http://localhost:3000/api/apply-coupon,1,0,0
```

---

## Ảnh chụp màn hình bằng chứng trên JMeter Summary Report

Ảnh dưới đây ghi nhận tỷ lệ lỗi assertion tại `07 POST /api/apply-coupon` (`423` lỗi = `282` ca `BUG-01` + `141` ca `BUG-02`) đã dùng làm bằng chứng đính kèm trên 2 GitHub Issues `#40` và `#41`:

![JMeter Summary Report ghi nhận lỗi tại 07 POST /api/apply-coupon](screenshots/load_summary.png)
