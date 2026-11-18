import { test, expect } from '../fixtures/test-fixtures';
import type { CouponApplyOutcome, CheckoutConfirmOutcome } from '../pages/checkout.page';
import type { TestUserSession } from '../scripts/prepare-test-data';
import couponTestCases from '../data/fr09-coupon.json';

interface CouponTestCase {
  tcId: string;
  hw02Ref: string;
  title: string;
  category: 'positive' | 'negative' | 'edge';
  precondition: {
    authenticated: boolean;
    userEmail: string | null;
    couponCodeInDb: string | null;
    customCouponFixture?: {
      code: string;
      type: 'percent' | 'fixed';
      discount_value: number;
      min_order_amount: number;
      expired_at: string;
      is_active: number;
      max_uses_per_user: number;
    };
    initialUsageCount: number;
    cartProduct: {
      name: string;
      price: number;
      quantity: number;
      category_id: number;
    } | null;
    directCheckoutTotal?: number;
    summary: string;
  };
  input: {
    couponCode: string;
    orderTotal: number;
    completeCheckout: boolean;
  };
  expectedUiResult: {
    shouldApply: boolean;
    discountAmount?: number;
    finalAmount: number;
    checkoutSuccessHeading?: string;
    expectedErrorSubstring?: string;
    summary?: string;
  };
  expectedApiStatus: number;
  expectedPersistence: {
    orderCreated: boolean;
    persistedOrderTotal: number | null;
    expectedUsageCountAfter: number;
  };
}

const typedCases = couponTestCases as CouponTestCase[];

test.describe('FR-09: Mã giảm giá & Thanh toán (Data-Driven Web UI)', () => {
  for (const tc of typedCases) {
    test(`${tc.tcId} [${tc.category}] - ${tc.title} (${tc.hw02Ref})`, async (
      { loginPage, checkoutPage, dataManager, createScopedUser, browserName },
      testInfo,
    ) => {
      let scopedUser: TestUserSession | null = null;
      let outcome!: CouponApplyOutcome;
      let checkoutOutcome: CheckoutConfirmOutcome | null = null;

      // ============================================================
      // ARRANGE: Chuẩn bị mã coupon, tài khoản cô lập & giỏ hàng
      // ============================================================
      await test.step('Arrange: Ensure coupons, scoped user & cart subtotal', async () => {
        await dataManager.ensureStandardCoupons();

        if (tc.precondition.customCouponFixture) {
          await dataManager.upsertCouponInTestDb(tc.precondition.customCouponFixture);
        }

        if (tc.precondition.authenticated) {
          scopedUser = await createScopedUser({
            name: 'FR09 Tester',
            phone: '0901234567',
            shipping_address: '123 Đ. Nguyễn Huệ, Quận 1, TP.HCM',
          });

          if (tc.precondition.initialUsageCount > 0 && tc.precondition.couponCodeInDb) {
            await dataManager.seedCouponUsageCount(
              scopedUser.token,
              tc.precondition.couponCodeInDb,
              tc.precondition.initialUsageCount,
            );
          }

          await loginPage.loginAsUser(scopedUser.email, scopedUser.password);
          await checkoutPage.gotoCheckoutDirectly(tc.input.orderTotal);
        } else {
          await loginPage.clearUserSession();
          await checkoutPage.gotoCheckoutDirectly(tc.input.orderTotal);
        }
      });

      // ============================================================
      // ACT: Nhập mã coupon và nhấn Áp dụng
      // ============================================================
      await test.step('Act: Apply discount coupon', async () => {
        outcome = await checkoutPage.applyCouponAndCapture(tc.input.couponCode);
      });

      // ============================================================
      // ASSERT: Kiểm chứng tính toán giảm giá & giao diện Coupon Form
      // (Thực hiện TRƯỚC khi đặt hàng để bảo toàn hiển thị form)
      // ============================================================
      await test.step('Assert: UI discount calculations & coupon section state', async () => {
        if (tc.expectedUiResult.shouldApply) {
          expect
            .soft(
              outcome.isApplied,
              `[${tc.tcId}] Mã giảm giá "${tc.input.couponCode}" phải được áp dụng thành công trên UI`,
            )
            .toBe(true);

          if (tc.expectedUiResult.discountAmount !== undefined) {
            expect
              .soft(
                outcome.discountAmount,
                `[${tc.tcId}] Số tiền giảm phải đúng theo đặc tả (kỳ vọng: ${tc.expectedUiResult.discountAmount})`,
              )
              .toBe(tc.expectedUiResult.discountAmount);
          }

          expect
            .soft(
              outcome.couponFinalAmount,
              `[${tc.tcId}] Thành tiền sau giảm phải đúng theo đặc tả (kỳ vọng: ${tc.expectedUiResult.finalAmount})`,
            )
            .toBe(tc.expectedUiResult.finalAmount);

          expect
            .soft(
              outcome.grandTotal,
              `[${tc.tcId}] Tổng thanh toán hiển thị trên UI phải là ${tc.expectedUiResult.finalAmount}`,
            )
            .toBe(tc.expectedUiResult.finalAmount);

          // Pattern 2: Component DOM visibility với timeout ngắn 2_000ms
          await expect
            .soft(
              checkoutPage.couponSuccessText,
              `[${tc.tcId}] Thông báo áp dụng thành công phải hiển thị trên UI`,
            )
            .toBeVisible({ timeout: 2_000 });
          await expect
            .soft(
              checkoutPage.couponErrorText,
              `[${tc.tcId}] Thông báo lỗi không được hiển thị khi áp mã hợp lệ`,
            )
            .toBeHidden({ timeout: 2_000 });
        } else {
          expect
            .soft(
              outcome.isApplied,
              `[${tc.tcId}] Mã giảm giá "${tc.input.couponCode}" không được phép áp dụng`,
            )
            .toBe(false);

          expect
            .soft(
              outcome.grandTotal,
              `[${tc.tcId}] Tổng thanh toán phải giữ nguyên không giảm (${tc.expectedUiResult.finalAmount})`,
            )
            .toBe(tc.expectedUiResult.finalAmount);

          if (tc.expectedUiResult.expectedErrorSubstring) {
            expect
              .soft(
                outcome.errorMessage,
                `[${tc.tcId}] Thông báo lỗi trên UI phải chứa cụm từ "${tc.expectedUiResult.expectedErrorSubstring}"`,
              )
              .toContain(tc.expectedUiResult.expectedErrorSubstring);
          }

          // Pattern 2: Component DOM visibility với timeout ngắn 2_000ms
          await expect
            .soft(
              checkoutPage.couponErrorText,
              `[${tc.tcId}] Thông báo lỗi phải hiển thị trên UI`,
            )
            .toBeVisible({ timeout: 2_000 });
          await expect
            .soft(
              checkoutPage.couponSuccessText,
              `[${tc.tcId}] Thông báo thành công không được hiển thị khi áp mã không hợp lệ`,
            )
            .toBeHidden({ timeout: 2_000 });
        }
      });

      // ============================================================
      // ASSERT: Kiểm chứng mã phản hồi API
      // ============================================================
      await test.step('Assert: API response status & body', async () => {
        expect
          .soft(
            outcome.apiStatus,
            `[${tc.tcId}] POST /api/apply-coupon phải trả về HTTP status ${tc.expectedApiStatus}, thực tế nhận: ${outcome.apiStatus}`,
          )
          .toBe(tc.expectedApiStatus);

        if (tc.expectedUiResult.shouldApply && outcome.apiBody) {
          expect
            .soft(
              Boolean(outcome.apiBody.success),
              `[${tc.tcId}] Thuộc tính success trong phản hồi JSON phải là true`,
            )
            .toBe(true);
        }
      });

      // ============================================================
      // ACT & ASSERT: Đặt hàng & Kiểm chứng Database Persistence
      // ============================================================
      await test.step('Act & Assert: Order placement & Database persistence (if completeCheckout)', async () => {
        if (tc.input.completeCheckout && outcome.isApplied) {
          checkoutOutcome = await checkoutPage.confirmCheckoutAndCapture();

          expect
            .soft(
              checkoutOutcome?.isSuccessVisible,
              `[${tc.tcId}] Màn hình thông báo thanh toán thành công phải hiển thị`,
            )
            .toBe(true);
          await expect
            .soft(
              checkoutPage.checkoutSuccessHeading,
              `[${tc.tcId}] Tiêu đề thanh toán thành công phải hiển thị`,
            )
            .toBeVisible({ timeout: 2_000 });

          if (scopedUser && tc.expectedPersistence.orderCreated) {
            const orders = await dataManager.getUserOrders(scopedUser.token);
            expect
              .soft(orders.length, `[${tc.tcId}] Phải tạo đơn hàng trong Database`)
              .toBeGreaterThan(0);
            if (orders.length > 0) {
              expect
                .soft(
                  orders[0].total_amount,
                  `[${tc.tcId}] Tổng tiền đơn hàng lưu trong Database phải là ${tc.expectedPersistence.persistedOrderTotal}`,
                )
                .toBe(tc.expectedPersistence.persistedOrderTotal);
            }
          }
        }

        // Pattern 4: Database Coupon Usage Persistence
        if (scopedUser && tc.precondition.couponCodeInDb) {
          const actualUsageCount = dataManager.getCouponUsageCountFromDb(
            scopedUser.id,
            tc.precondition.couponCodeInDb,
          );
          expect
            .soft(
              actualUsageCount,
              `[${tc.tcId}] Số lượt sử dụng mã ${tc.precondition.couponCodeInDb} của user trong SQLite phải là ${tc.expectedPersistence.expectedUsageCountAfter}`,
            )
            .toBe(tc.expectedPersistence.expectedUsageCountAfter);
        }
      });

      const currentUserId = scopedUser ? (scopedUser as TestUserSession).id : null;
      const persistedUsage =
        currentUserId && tc.precondition.couponCodeInDb
          ? dataManager.getCouponUsageCountFromDb(currentUserId, tc.precondition.couponCodeInDb)
          : null;

      // Đính kèm bằng chứng thực thi chi tiết vào Playwright Report
      await testInfo.attach('fr09-execution-evidence.json', {
        body: JSON.stringify(
          {
            tcId: tc.tcId,
            browser: browserName,
            category: tc.category,
            input: tc.input,
            outcome,
            checkoutOutcome,
            persistedUsageCount: persistedUsage,
          },
          null,
          2,
        ),
        contentType: 'application/json',
      });
    });
  }
});
