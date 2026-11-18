# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr09-coupon.spec.ts >> FR-09: Mã giảm giá & Thanh toán (Data-Driven Web UI) >> HW04-FR09-TC02 [positive] - Áp dụng mã giảm phần trăm SAVE10 (10%) trên đơn hàng tròn 500.000 ₫ (P09-TC-02)
- Location: tests\fr09-coupon.spec.ts:61:5

# Error details

```
Error: [HW04-FR09-TC02] Số tiền giảm phải đúng theo đặc tả (kỳ vọng: 50000)

expect(received).toBe(expected) // Object.is equality

Expected: 50000
Received: -4500000
```

```
Error: [HW04-FR09-TC02] Thành tiền sau giảm phải đúng theo đặc tả (kỳ vọng: 450000)

expect(received).toBe(expected) // Object.is equality

Expected: 450000
Received: 5000000
```

```
Error: [HW04-FR09-TC02] Tổng thanh toán hiển thị trên UI phải là 450000

expect(received).toBe(expected) // Object.is equality

Expected: 450000
Received: 5000000
```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - banner [ref=f1e4]:
    - link "EShop" [ref=f1e5] [cursor=pointer]:
      - /url: /
    - navigation [ref=f1e6]:
      - link "Giỏ hàng" [ref=f1e7] [cursor=pointer]:
        - /url: /cart
      - generic [ref=f1e8]:
        - link "Chào, FR09 Tester" [ref=f1e9] [cursor=pointer]:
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
        - spinbutton [ref=f1e18]: "500000"
      - generic [ref=f1e19]:
        - generic [ref=f1e20]: Mã Giảm Giá
        - generic [ref=f1e21]:
          - textbox "Nhập mã giảm giá..." [ref=f1e22]: SAVE10
          - button "Áp dụng" [ref=f1e23] [cursor=pointer]
        - generic [ref=f1e24]:
          - paragraph [ref=f1e25]: ✅ Áp dụng thành công! Giảm 10%
          - paragraph [ref=f1e26]:
            - text: "Tiết kiệm:"
            - strong [ref=f1e27]: "-4,500,000 ₫"
          - paragraph [ref=f1e28]:
            - text: "Thành tiền:"
            - strong [ref=f1e29]: 5,000,000 ₫
      - generic [ref=f1e30]: "Tổng thanh toán: 5,000,000 ₫"
      - button "Xác Nhận Thanh Toán" [ref=f1e32] [cursor=pointer]
  - contentinfo [ref=f1e33]: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
  43  |     checkoutSuccessHeading?: string;
  44  |     expectedErrorSubstring?: string;
  45  |     summary?: string;
  46  |   };
  47  |   expectedApiStatus: number;
  48  |   expectedPersistence: {
  49  |     orderCreated: boolean;
  50  |     persistedOrderTotal: number | null;
  51  |     expectedUsageCountAfter: number;
  52  |   };
  53  | }
  54  | 
  55  | const typedCases = couponTestCases as CouponTestCase[];
  56  | 
  57  | test.describe('FR-09: Mã giảm giá & Thanh toán (Data-Driven Web UI)', () => {
  58  |   for (const tc of typedCases) {
  59  |     // The matrix covers authenticated coupon transactions. Track the guest access-control case separately.
  60  |     const run = process.env.MATRIX_JSON && !tc.precondition.authenticated ? test.skip : test;
  61  |     run(`${tc.tcId} [${tc.category}] - ${tc.title} (${tc.hw02Ref})`, async (
  62  |       { loginPage, checkoutPage, dataManager, createScopedUser, browserName },
  63  |       testInfo,
  64  |     ) => {
  65  |       let scopedUser: TestUserSession | null = null;
  66  |       let outcome!: CouponApplyOutcome;
  67  |       let checkoutOutcome: CheckoutConfirmOutcome | null = null;
  68  | 
  69  |       // ============================================================
  70  |       // ARRANGE: Chuẩn bị mã coupon, tài khoản cô lập & giỏ hàng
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
> 143 |             .toBe(tc.expectedUiResult.finalAmount);
      |              ^ Error: [HW04-FR09-TC02] Tổng thanh toán hiển thị trên UI phải là 450000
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
```