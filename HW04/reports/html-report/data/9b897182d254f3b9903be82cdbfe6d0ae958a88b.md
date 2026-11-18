# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr09-coupon.spec.ts >> FR-09: Mã giảm giá & Thanh toán (Data-Driven Web UI) >> HW04-FR09-TC06 [edge] - Áp dụng mã VIP100 tại đúng biên ngưỡng đơn hàng tối thiểu (total = 300.000 ₫) (SRS FR-09 (C3 ON-Boundary) / đối chiếu P09-TC-15)
- Location: tests\fr09-coupon.spec.ts:61:5

# Error details

```
Error: [HW04-FR09-TC06] Mã giảm giá "VIP100" phải được áp dụng thành công trên UI

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: [HW04-FR09-TC06] Số tiền giảm phải đúng theo đặc tả (kỳ vọng: 100000)

expect(received).toBe(expected) // Object.is equality

Expected: 100000
Received: null
```

```
Error: [HW04-FR09-TC06] Thành tiền sau giảm phải đúng theo đặc tả (kỳ vọng: 200000)

expect(received).toBe(expected) // Object.is equality

Expected: 200000
Received: null
```

```
Error: [HW04-FR09-TC06] Tổng thanh toán hiển thị trên UI phải là 200000

expect(received).toBe(expected) // Object.is equality

Expected: 200000
Received: 300000
```

```
Error: [HW04-FR09-TC06] Thông báo áp dụng thành công phải hiển thị trên UI

expect(locator).toBeVisible() failed

Locator: locator('div.bg-gray-50').filter({ hasText: 'Mã Giảm Giá' }).getByText(/^✅/)
Expected: visible
Timeout: 2000ms
Error: element(s) not found

Call log:
  - [HW04-FR09-TC06] Thông báo áp dụng thành công phải hiển thị trên UI locator('div.bg-gray-50').filter({ hasText: 'Mã Giảm Giá' }).getByText(/^✅/) with timeout 2000ms
  - waiting for locator('div.bg-gray-50').filter({ hasText: 'Mã Giảm Giá' }).getByText(/^✅/)

```

```yaml
- banner:
  - link "EShop":
    - /url: /
  - navigation:
    - link "Giỏ hàng":
      - /url: /cart
    - link "Chào, FR09 Tester":
      - /url: /profile
    - button "Thoát"
- main:
  - heading "Xác Nhận Đơn Hàng" [level=2]
  - heading "Sản phẩm:" [level=3]
  - list
  - text: "Tổng tiền thanh toán (VND):"
  - spinbutton: "300000"
  - text: Mã Giảm Giá
  - textbox "Nhập mã giảm giá...": VIP100
  - button "Áp dụng"
  - paragraph: Đơn hàng chưa đủ giá trị tối thiểu 300,000 ₫ để áp dụng mã này
  - text: "Tổng thanh toán: 300,000 ₫"
  - button "Xác Nhận Thanh Toán"
- contentinfo: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

```
Error: [HW04-FR09-TC06] Thông báo lỗi không được hiển thị khi áp mã hợp lệ

expect(locator).toBeHidden() failed

Locator:  locator('div.bg-gray-50').filter({ hasText: 'Mã Giảm Giá' }).locator('p.text-red-600')
Expected: hidden
Received: visible
Timeout:  2000ms

Call log:
  - [HW04-FR09-TC06] Thông báo lỗi không được hiển thị khi áp mã hợp lệ locator('div.bg-gray-50').filter({ hasText: 'Mã Giảm Giá' }).locator('p.text-red-600') with timeout 2000ms
  - waiting for locator('div.bg-gray-50').filter({ hasText: 'Mã Giảm Giá' }).locator('p.text-red-600')
    20 × locator resolved to <p class="mt-2 text-red-600 text-sm">Đơn hàng chưa đủ giá trị tối thiểu 300,000 ₫ để á…</p>
       - unexpected value "visible"

```

```yaml
- paragraph: Đơn hàng chưa đủ giá trị tối thiểu 300,000 ₫ để áp dụng mã này
```

```
Error: [HW04-FR09-TC06] POST /api/apply-coupon phải trả về HTTP status 200, thực tế nhận: 400

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 400
```

```
Error: [HW04-FR09-TC06] Thuộc tính success trong phản hồi JSON phải là true

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Test source

```ts
  115 |           expect
  116 |             .soft(
  117 |               outcome.isApplied,
  118 |               `[${tc.tcId}] Mã giảm giá "${tc.input.couponCode}" phải được áp dụng thành công trên UI`,
  119 |             )
  120 |             .toBe(true);
  121 | 
  122 |           if (tc.expectedUiResult.discountAmount !== undefined) {
  123 |             expect
  124 |               .soft(
  125 |                 outcome.discountAmount,
  126 |                 `[${tc.tcId}] Số tiền giảm phải đúng theo đặc tả (kỳ vọng: ${tc.expectedUiResult.discountAmount})`,
  127 |               )
  128 |               .toBe(tc.expectedUiResult.discountAmount);
  129 |           }
  130 | 
  131 |           expect
  132 |             .soft(
  133 |               outcome.couponFinalAmount,
  134 |               `[${tc.tcId}] Thành tiền sau giảm phải đúng theo đặc tả (kỳ vọng: ${tc.expectedUiResult.finalAmount})`,
  135 |             )
  136 |             .toBe(tc.expectedUiResult.finalAmount);
  137 | 
  138 |           expect
  139 |             .soft(
  140 |               outcome.grandTotal,
  141 |               `[${tc.tcId}] Tổng thanh toán hiển thị trên UI phải là ${tc.expectedUiResult.finalAmount}`,
  142 |             )
  143 |             .toBe(tc.expectedUiResult.finalAmount);
  144 | 
  145 |           // Pattern 2: Component DOM visibility với timeout ngắn 2_000ms
  146 |           await expect
  147 |             .soft(
  148 |               checkoutPage.couponSuccessText,
  149 |               `[${tc.tcId}] Thông báo áp dụng thành công phải hiển thị trên UI`,
  150 |             )
  151 |             .toBeVisible({ timeout: 2_000 });
  152 |           await expect
  153 |             .soft(
  154 |               checkoutPage.couponErrorText,
  155 |               `[${tc.tcId}] Thông báo lỗi không được hiển thị khi áp mã hợp lệ`,
  156 |             )
  157 |             .toBeHidden({ timeout: 2_000 });
  158 |         } else {
  159 |           expect
  160 |             .soft(
  161 |               outcome.isApplied,
  162 |               `[${tc.tcId}] Mã giảm giá "${tc.input.couponCode}" không được phép áp dụng`,
  163 |             )
  164 |             .toBe(false);
  165 | 
  166 |           expect
  167 |             .soft(
  168 |               outcome.grandTotal,
  169 |               `[${tc.tcId}] Tổng thanh toán phải giữ nguyên không giảm (${tc.expectedUiResult.finalAmount})`,
  170 |             )
  171 |             .toBe(tc.expectedUiResult.finalAmount);
  172 | 
  173 |           if (tc.expectedUiResult.expectedErrorSubstring) {
  174 |             expect
  175 |               .soft(
  176 |                 outcome.errorMessage,
  177 |                 `[${tc.tcId}] Thông báo lỗi trên UI phải chứa cụm từ "${tc.expectedUiResult.expectedErrorSubstring}"`,
  178 |               )
  179 |               .toContain(tc.expectedUiResult.expectedErrorSubstring);
  180 |           }
  181 | 
  182 |           // Pattern 2: Component DOM visibility với timeout ngắn 2_000ms
  183 |           await expect
  184 |             .soft(
  185 |               checkoutPage.couponErrorText,
  186 |               `[${tc.tcId}] Thông báo lỗi phải hiển thị trên UI`,
  187 |             )
  188 |             .toBeVisible({ timeout: 2_000 });
  189 |           await expect
  190 |             .soft(
  191 |               checkoutPage.couponSuccessText,
  192 |               `[${tc.tcId}] Thông báo thành công không được hiển thị khi áp mã không hợp lệ`,
  193 |             )
  194 |             .toBeHidden({ timeout: 2_000 });
  195 |         }
  196 |       });
  197 | 
  198 |       // ============================================================
  199 |       // ASSERT: Kiểm chứng mã phản hồi API
  200 |       // ============================================================
  201 |       await test.step('Assert: API response status & body', async () => {
  202 |         expect
  203 |           .soft(
  204 |             outcome.apiStatus,
  205 |             `[${tc.tcId}] POST /api/apply-coupon phải trả về HTTP status ${tc.expectedApiStatus}, thực tế nhận: ${outcome.apiStatus}`,
  206 |           )
  207 |           .toBe(tc.expectedApiStatus);
  208 | 
  209 |         if (tc.expectedUiResult.shouldApply && outcome.apiBody) {
  210 |           expect
  211 |             .soft(
  212 |               Boolean(outcome.apiBody.success),
  213 |               `[${tc.tcId}] Thuộc tính success trong phản hồi JSON phải là true`,
  214 |             )
> 215 |             .toBe(true);
      |              ^ Error: [HW04-FR09-TC06] Thuộc tính success trong phản hồi JSON phải là true
  216 |         }
  217 |       });
  218 | 
  219 |       // ============================================================
  220 |       // ACT & ASSERT: Đặt hàng & Kiểm chứng Database Persistence
  221 |       // ============================================================
  222 |       await test.step('Act & Assert: Order placement & Database persistence (if completeCheckout)', async () => {
  223 |         if (tc.input.completeCheckout && outcome.isApplied) {
  224 |           checkoutOutcome = await checkoutPage.confirmCheckoutAndCapture();
  225 | 
  226 |           expect
  227 |             .soft(
  228 |               checkoutOutcome?.isSuccessVisible,
  229 |               `[${tc.tcId}] Màn hình thông báo thanh toán thành công phải hiển thị`,
  230 |             )
  231 |             .toBe(true);
  232 |           await expect
  233 |             .soft(
  234 |               checkoutPage.checkoutSuccessHeading,
  235 |               `[${tc.tcId}] Tiêu đề thanh toán thành công phải hiển thị`,
  236 |             )
  237 |             .toBeVisible({ timeout: 2_000 });
  238 | 
  239 |           if (scopedUser && tc.expectedPersistence.orderCreated) {
  240 |             const orders = await dataManager.getUserOrders(scopedUser.token);
  241 |             expect
  242 |               .soft(orders.length, `[${tc.tcId}] Phải tạo đơn hàng trong Database`)
  243 |               .toBeGreaterThan(0);
  244 |             if (orders.length > 0) {
  245 |               expect
  246 |                 .soft(
  247 |                   orders[0].total_amount,
  248 |                   `[${tc.tcId}] Tổng tiền đơn hàng lưu trong Database phải là ${tc.expectedPersistence.persistedOrderTotal}`,
  249 |                 )
  250 |                 .toBe(tc.expectedPersistence.persistedOrderTotal);
  251 |             }
  252 |           }
  253 |         }
  254 | 
  255 |         // Pattern 4: Database Coupon Usage Persistence
  256 |         if (scopedUser && tc.precondition.couponCodeInDb) {
  257 |           const actualUsageCount = dataManager.getCouponUsageCountFromDb(
  258 |             scopedUser.id,
  259 |             tc.precondition.couponCodeInDb,
  260 |           );
  261 |           expect
  262 |             .soft(
  263 |               actualUsageCount,
  264 |               `[${tc.tcId}] Số lượt sử dụng mã ${tc.precondition.couponCodeInDb} của user trong SQLite phải là ${tc.expectedPersistence.expectedUsageCountAfter}`,
  265 |             )
  266 |             .toBe(tc.expectedPersistence.expectedUsageCountAfter);
  267 |         }
  268 |       });
  269 | 
  270 |       const currentUserId = scopedUser ? (scopedUser as TestUserSession).id : null;
  271 |       const persistedUsage =
  272 |         currentUserId && tc.precondition.couponCodeInDb
  273 |           ? dataManager.getCouponUsageCountFromDb(currentUserId, tc.precondition.couponCodeInDb)
  274 |           : null;
  275 | 
  276 |       // Đính kèm bằng chứng thực thi chi tiết vào Playwright Report
  277 |       await testInfo.attach('fr09-execution-evidence.json', {
  278 |         body: JSON.stringify(
  279 |           {
  280 |             tcId: tc.tcId,
  281 |             browser: browserName,
  282 |             category: tc.category,
  283 |             input: tc.input,
  284 |             outcome,
  285 |             checkoutOutcome,
  286 |             persistedUsageCount: persistedUsage,
  287 |           },
  288 |           null,
  289 |           2,
  290 |         ),
  291 |         contentType: 'application/json',
  292 |       });
  293 |     });
  294 |   }
  295 | });
  296 | 
```