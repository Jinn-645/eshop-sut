# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr09-coupon.spec.ts >> FR-09: Mã giảm giá & Thanh toán (Data-Driven Web UI) >> HW04-FR09-TC06 [edge] - Áp dụng mã VIP100 tại đúng biên ngưỡng đơn hàng tối thiểu (total = 300.000 ₫) (SRS FR-09 (C3 ON-Boundary) / đối chiếu P09-TC-15)
- Location: tests\fr09-coupon.spec.ts:59:5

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
  113 |           expect
  114 |             .soft(
  115 |               outcome.isApplied,
  116 |               `[${tc.tcId}] Mã giảm giá "${tc.input.couponCode}" phải được áp dụng thành công trên UI`,
  117 |             )
  118 |             .toBe(true);
  119 | 
  120 |           if (tc.expectedUiResult.discountAmount !== undefined) {
  121 |             expect
  122 |               .soft(
  123 |                 outcome.discountAmount,
  124 |                 `[${tc.tcId}] Số tiền giảm phải đúng theo đặc tả (kỳ vọng: ${tc.expectedUiResult.discountAmount})`,
  125 |               )
  126 |               .toBe(tc.expectedUiResult.discountAmount);
  127 |           }
  128 | 
  129 |           expect
  130 |             .soft(
  131 |               outcome.couponFinalAmount,
  132 |               `[${tc.tcId}] Thành tiền sau giảm phải đúng theo đặc tả (kỳ vọng: ${tc.expectedUiResult.finalAmount})`,
  133 |             )
  134 |             .toBe(tc.expectedUiResult.finalAmount);
  135 | 
  136 |           expect
  137 |             .soft(
  138 |               outcome.grandTotal,
  139 |               `[${tc.tcId}] Tổng thanh toán hiển thị trên UI phải là ${tc.expectedUiResult.finalAmount}`,
  140 |             )
  141 |             .toBe(tc.expectedUiResult.finalAmount);
  142 | 
  143 |           // Pattern 2: Component DOM visibility với timeout ngắn 2_000ms
  144 |           await expect
  145 |             .soft(
  146 |               checkoutPage.couponSuccessText,
  147 |               `[${tc.tcId}] Thông báo áp dụng thành công phải hiển thị trên UI`,
  148 |             )
  149 |             .toBeVisible({ timeout: 2_000 });
  150 |           await expect
  151 |             .soft(
  152 |               checkoutPage.couponErrorText,
  153 |               `[${tc.tcId}] Thông báo lỗi không được hiển thị khi áp mã hợp lệ`,
  154 |             )
  155 |             .toBeHidden({ timeout: 2_000 });
  156 |         } else {
  157 |           expect
  158 |             .soft(
  159 |               outcome.isApplied,
  160 |               `[${tc.tcId}] Mã giảm giá "${tc.input.couponCode}" không được phép áp dụng`,
  161 |             )
  162 |             .toBe(false);
  163 | 
  164 |           expect
  165 |             .soft(
  166 |               outcome.grandTotal,
  167 |               `[${tc.tcId}] Tổng thanh toán phải giữ nguyên không giảm (${tc.expectedUiResult.finalAmount})`,
  168 |             )
  169 |             .toBe(tc.expectedUiResult.finalAmount);
  170 | 
  171 |           if (tc.expectedUiResult.expectedErrorSubstring) {
  172 |             expect
  173 |               .soft(
  174 |                 outcome.errorMessage,
  175 |                 `[${tc.tcId}] Thông báo lỗi trên UI phải chứa cụm từ "${tc.expectedUiResult.expectedErrorSubstring}"`,
  176 |               )
  177 |               .toContain(tc.expectedUiResult.expectedErrorSubstring);
  178 |           }
  179 | 
  180 |           // Pattern 2: Component DOM visibility với timeout ngắn 2_000ms
  181 |           await expect
  182 |             .soft(
  183 |               checkoutPage.couponErrorText,
  184 |               `[${tc.tcId}] Thông báo lỗi phải hiển thị trên UI`,
  185 |             )
  186 |             .toBeVisible({ timeout: 2_000 });
  187 |           await expect
  188 |             .soft(
  189 |               checkoutPage.couponSuccessText,
  190 |               `[${tc.tcId}] Thông báo thành công không được hiển thị khi áp mã không hợp lệ`,
  191 |             )
  192 |             .toBeHidden({ timeout: 2_000 });
  193 |         }
  194 |       });
  195 | 
  196 |       // ============================================================
  197 |       // ASSERT: Kiểm chứng mã phản hồi API
  198 |       // ============================================================
  199 |       await test.step('Assert: API response status & body', async () => {
  200 |         expect
  201 |           .soft(
  202 |             outcome.apiStatus,
  203 |             `[${tc.tcId}] POST /api/apply-coupon phải trả về HTTP status ${tc.expectedApiStatus}, thực tế nhận: ${outcome.apiStatus}`,
  204 |           )
  205 |           .toBe(tc.expectedApiStatus);
  206 | 
  207 |         if (tc.expectedUiResult.shouldApply && outcome.apiBody) {
  208 |           expect
  209 |             .soft(
  210 |               Boolean(outcome.apiBody.success),
  211 |               `[${tc.tcId}] Thuộc tính success trong phản hồi JSON phải là true`,
  212 |             )
> 213 |             .toBe(true);
      |              ^ Error: [HW04-FR09-TC06] Thuộc tính success trong phản hồi JSON phải là true
  214 |         }
  215 |       });
  216 | 
  217 |       // ============================================================
  218 |       // ACT & ASSERT: Đặt hàng & Kiểm chứng Database Persistence
  219 |       // ============================================================
  220 |       await test.step('Act & Assert: Order placement & Database persistence (if completeCheckout)', async () => {
  221 |         if (tc.input.completeCheckout && outcome.isApplied) {
  222 |           checkoutOutcome = await checkoutPage.confirmCheckoutAndCapture();
  223 | 
  224 |           expect
  225 |             .soft(
  226 |               checkoutOutcome?.isSuccessVisible,
  227 |               `[${tc.tcId}] Màn hình thông báo thanh toán thành công phải hiển thị`,
  228 |             )
  229 |             .toBe(true);
  230 |           await expect
  231 |             .soft(
  232 |               checkoutPage.checkoutSuccessHeading,
  233 |               `[${tc.tcId}] Tiêu đề thanh toán thành công phải hiển thị`,
  234 |             )
  235 |             .toBeVisible({ timeout: 2_000 });
  236 | 
  237 |           if (scopedUser && tc.expectedPersistence.orderCreated) {
  238 |             const orders = await dataManager.getUserOrders(scopedUser.token);
  239 |             expect
  240 |               .soft(orders.length, `[${tc.tcId}] Phải tạo đơn hàng trong Database`)
  241 |               .toBeGreaterThan(0);
  242 |             if (orders.length > 0) {
  243 |               expect
  244 |                 .soft(
  245 |                   orders[0].total_amount,
  246 |                   `[${tc.tcId}] Tổng tiền đơn hàng lưu trong Database phải là ${tc.expectedPersistence.persistedOrderTotal}`,
  247 |                 )
  248 |                 .toBe(tc.expectedPersistence.persistedOrderTotal);
  249 |             }
  250 |           }
  251 |         }
  252 | 
  253 |         // Pattern 4: Database Coupon Usage Persistence
  254 |         if (scopedUser && tc.precondition.couponCodeInDb) {
  255 |           const actualUsageCount = dataManager.getCouponUsageCountFromDb(
  256 |             scopedUser.id,
  257 |             tc.precondition.couponCodeInDb,
  258 |           );
  259 |           expect
  260 |             .soft(
  261 |               actualUsageCount,
  262 |               `[${tc.tcId}] Số lượt sử dụng mã ${tc.precondition.couponCodeInDb} của user trong SQLite phải là ${tc.expectedPersistence.expectedUsageCountAfter}`,
  263 |             )
  264 |             .toBe(tc.expectedPersistence.expectedUsageCountAfter);
  265 |         }
  266 |       });
  267 | 
  268 |       const currentUserId = scopedUser ? (scopedUser as TestUserSession).id : null;
  269 |       const persistedUsage =
  270 |         currentUserId && tc.precondition.couponCodeInDb
  271 |           ? dataManager.getCouponUsageCountFromDb(currentUserId, tc.precondition.couponCodeInDb)
  272 |           : null;
  273 | 
  274 |       // Đính kèm bằng chứng thực thi chi tiết vào Playwright Report
  275 |       await testInfo.attach('fr09-execution-evidence.json', {
  276 |         body: JSON.stringify(
  277 |           {
  278 |             tcId: tc.tcId,
  279 |             browser: browserName,
  280 |             category: tc.category,
  281 |             input: tc.input,
  282 |             outcome,
  283 |             checkoutOutcome,
  284 |             persistedUsageCount: persistedUsage,
  285 |           },
  286 |           null,
  287 |           2,
  288 |         ),
  289 |         contentType: 'application/json',
  290 |       });
  291 |     });
  292 |   }
  293 | });
  294 | 
```