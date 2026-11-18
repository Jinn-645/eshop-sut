# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr09-coupon.spec.ts >> FR-09: Mã giảm giá & Thanh toán (Data-Driven Web UI) >> HW04-FR09-TC10 [negative] - Từ chối mã BIGBUY khi tổng đơn hàng thấp hơn ngưỡng tối thiểu (400.000 ₫ < 500.000 ₫) (SRS FR-09 (C3 / P09-EP-07))
- Location: tests\fr09-coupon.spec.ts:59:5

# Error details

```
Error: [HW04-FR09-TC10] Tổng thanh toán phải giữ nguyên không giảm (400000)

expect(received).toBe(expected) // Object.is equality

Expected: 400000
Received: 0
```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - banner [ref=f1e4]:
    - link "EShop" [ref=f1e5]:
      - /url: /
    - navigation [ref=f1e6]:
      - link "Giỏ hàng" [ref=f1e7]:
        - /url: /cart
      - generic [ref=f1e8]:
        - link "Chào, FR09 Tester" [ref=f1e9]:
          - /url: /profile
        - button "Thoát" [ref=f1e10] [cursor=pointer]
  - main [ref=f1e11]:
    - generic [ref=f1e12]:
      - heading "Xác Nhận Đơn Hàng" [level=2] [ref=f1e13]
      - generic [ref=f1e14]:
        - heading "Sản phẩm:" [level=3] [ref=f1e15]
        - list
      - generic [ref=f1e16]:
        - generic [ref=f1e17]: "Tổng tiền thanh toán (VND):"
        - spinbutton [ref=f1e18]: "0"
      - generic [ref=f1e19]:
        - generic [ref=f1e20]: Mã Giảm Giá
        - generic [ref=f1e21]:
          - textbox "Nhập mã giảm giá..." [ref=f1e22]: BIGBUY
          - button "Áp dụng" [ref=f1e23] [cursor=pointer]
        - paragraph [ref=f1e24]: Đơn hàng chưa đủ giá trị tối thiểu 500,000 ₫ để áp dụng mã này
      - generic [ref=f1e25]: "Tổng thanh toán: 0 ₫"
      - button "Xác Nhận Thanh Toán" [ref=f1e27] [cursor=pointer]
  - contentinfo [ref=f1e28]: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
  69  |       // ============================================================
  70  |       await test.step('Arrange: Ensure coupons, scoped user & cart subtotal', async () => {
  71  |         await dataManager.ensureStandardCoupons();
  72  | 
  73  |         if (tc.precondition.customCouponFixture) {
  74  |           await dataManager.upsertCouponInTestDb(tc.precondition.customCouponFixture);
  75  |         }
  76  | 
  77  |         if (tc.precondition.authenticated) {
  78  |           scopedUser = await createScopedUser({
  79  |             name: 'FR09 Tester',
  80  |             phone: '0901234567',
  81  |             shipping_address: '123 Đ. Nguyễn Huệ, Quận 1, TP.HCM',
  82  |           });
  83  | 
  84  |           if (tc.precondition.initialUsageCount > 0 && tc.precondition.couponCodeInDb) {
  85  |             await dataManager.seedCouponUsageCount(
  86  |               scopedUser.token,
  87  |               tc.precondition.couponCodeInDb,
  88  |               tc.precondition.initialUsageCount,
  89  |             );
  90  |           }
  91  | 
  92  |           await loginPage.loginAsUser(scopedUser.email, scopedUser.password);
  93  |           await checkoutPage.gotoCheckoutDirectly(tc.input.orderTotal);
  94  |         } else {
  95  |           await loginPage.clearUserSession();
  96  |           await checkoutPage.gotoCheckoutDirectly(tc.input.orderTotal);
  97  |         }
  98  |       });
  99  | 
  100 |       // ============================================================
  101 |       // ACT: Nhập mã coupon và nhấn Áp dụng
  102 |       // ============================================================
  103 |       await test.step('Act: Apply discount coupon', async () => {
  104 |         outcome = await checkoutPage.applyCouponAndCapture(tc.input.couponCode);
  105 |       });
  106 | 
  107 |       // ============================================================
  108 |       // ASSERT: Kiểm chứng tính toán giảm giá & giao diện Coupon Form
  109 |       // (Thực hiện TRƯỚC khi đặt hàng để bảo toàn hiển thị form)
  110 |       // ============================================================
  111 |       await test.step('Assert: UI discount calculations & coupon section state', async () => {
  112 |         if (tc.expectedUiResult.shouldApply) {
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
> 169 |             .toBe(tc.expectedUiResult.finalAmount);
      |              ^ Error: [HW04-FR09-TC10] Tổng thanh toán phải giữ nguyên không giảm (400000)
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
  213 |             .toBe(true);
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
```