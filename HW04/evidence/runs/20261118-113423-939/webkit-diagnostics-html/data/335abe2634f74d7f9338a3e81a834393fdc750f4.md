# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr09-coupon.spec.ts >> FR-09: Mã giảm giá & Thanh toán (Data-Driven Web UI) >> HW04-FR09-TC10 [negative] - Từ chối mã BIGBUY khi tổng đơn hàng thấp hơn ngưỡng tối thiểu (400.000 ₫ < 500.000 ₫) (SRS FR-09 (C3 / P09-EP-07))
- Location: tests\fr09-coupon.spec.ts:61:5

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
  71  |       // ============================================================
  72  |       await test.step('Arrange: Ensure coupons, scoped user & cart subtotal', async () => {
  73  |         await dataManager.ensureStandardCoupons();
  74  | 
  75  |         if (tc.precondition.customCouponFixture) {
  76  |           await dataManager.upsertCouponInTestDb(tc.precondition.customCouponFixture);
  77  |         }
  78  | 
  79  |         if (tc.precondition.authenticated) {
  80  |           scopedUser = await createScopedUser({
  81  |             name: 'FR09 Tester',
  82  |             phone: '0901234567',
  83  |             shipping_address: '123 Đ. Nguyễn Huệ, Quận 1, TP.HCM',
  84  |           });
  85  | 
  86  |           if (tc.precondition.initialUsageCount > 0 && tc.precondition.couponCodeInDb) {
  87  |             await dataManager.seedCouponUsageCount(
  88  |               scopedUser.token,
  89  |               tc.precondition.couponCodeInDb,
  90  |               tc.precondition.initialUsageCount,
  91  |             );
  92  |           }
  93  | 
  94  |           await loginPage.loginAsUser(scopedUser.email, scopedUser.password);
  95  |           await checkoutPage.gotoCheckoutDirectly(tc.input.orderTotal);
  96  |         } else {
  97  |           await loginPage.clearUserSession();
  98  |           await checkoutPage.gotoCheckoutDirectly(tc.input.orderTotal);
  99  |         }
  100 |       });
  101 | 
  102 |       // ============================================================
  103 |       // ACT: Nhập mã coupon và nhấn Áp dụng
  104 |       // ============================================================
  105 |       await test.step('Act: Apply discount coupon', async () => {
  106 |         outcome = await checkoutPage.applyCouponAndCapture(tc.input.couponCode);
  107 |       });
  108 | 
  109 |       // ============================================================
  110 |       // ASSERT: Kiểm chứng tính toán giảm giá & giao diện Coupon Form
  111 |       // (Thực hiện TRƯỚC khi đặt hàng để bảo toàn hiển thị form)
  112 |       // ============================================================
  113 |       await test.step('Assert: UI discount calculations & coupon section state', async () => {
  114 |         if (tc.expectedUiResult.shouldApply) {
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
> 171 |             .toBe(tc.expectedUiResult.finalAmount);
      |              ^ Error: [HW04-FR09-TC10] Tổng thanh toán phải giữ nguyên không giảm (400000)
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
  215 |             .toBe(true);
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
```