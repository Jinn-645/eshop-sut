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
      { loginPage, checkoutPage, dataManager, createScopedUser },
      testInfo,
    ) => {
      // ============================================================
      // ARRANGE: Chuẩn bị mã coupon, tài khoản cô lập & giỏ hàng
      // ============================================================
      await dataManager.ensureStandardCoupons();

      if (tc.precondition.customCouponFixture) {
        await dataManager.upsertCouponInTestDb(tc.precondition.customCouponFixture);
      }

      let scopedUser: TestUserSession | null = null;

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

      // ============================================================
      // ACT: Nhập mã coupon, nhấn Áp dụng và Đặt hàng (nếu chỉ định)
      // ============================================================
      const outcome: CouponApplyOutcome = await checkoutPage.applyCouponAndCapture(
        tc.input.couponCode,
      );

      let checkoutOutcome: CheckoutConfirmOutcome | null = null;
      if (tc.input.completeCheckout && outcome.isApplied) {
        checkoutOutcome = await checkoutPage.confirmCheckoutAndCapture();
      }

      // Đính kèm bằng chứng thực thi chi tiết
      await testInfo.attach('fr09-execution-evidence.json', {
        body: JSON.stringify(
          {
            tcId: tc.tcId,
            category: tc.category,
            input: tc.input,
            outcome,
            checkoutOutcome,
          },
          null,
          2,
        ),
        contentType: 'application/json',
      });

      // ============================================================
      // ASSERT: Kiểm chứng 3 lớp (UI State, API Status, Database Persistence)
      // ============================================================

      // 1. Kiểm chứng UI & Tính toán giảm giá (Pattern 1: Web-first UI)
      if (tc.expectedUiResult.shouldApply) {
        expect(
          outcome.isApplied,
          `[${tc.tcId}] Mã giảm giá "${tc.input.couponCode}" phải được áp dụng thành công trên UI`,
        ).toBe(true);

        if (tc.expectedUiResult.discountAmount !== undefined) {
          expect(
            outcome.discountAmount,
            `[${tc.tcId}] Số tiền giảm phải đúng theo đặc tả (kỳ vọng: ${tc.expectedUiResult.discountAmount})`,
          ).toBe(tc.expectedUiResult.discountAmount);
        }

        expect(
          outcome.couponFinalAmount,
          `[${tc.tcId}] Thành tiền sau giảm phải đúng theo đặc tả (kỳ vọng: ${tc.expectedUiResult.finalAmount})`,
        ).toBe(tc.expectedUiResult.finalAmount);

        expect(
          outcome.grandTotal,
          `[${tc.tcId}] Tổng thanh toán hiển thị trên UI phải là ${tc.expectedUiResult.finalAmount}`,
        ).toBe(tc.expectedUiResult.finalAmount);

        // Pattern 2: Component DOM visibility
        await expect(checkoutPage.couponSuccessText).toBeVisible();
        await expect(checkoutPage.couponErrorText).toBeHidden();

        if (tc.input.completeCheckout) {
          expect(
            checkoutOutcome?.isSuccessVisible,
            `[${tc.tcId}] Màn hình thông báo thanh toán thành công phải hiển thị`,
          ).toBe(true);
          await expect(checkoutPage.checkoutSuccessHeading).toBeVisible();
        }
      } else {
        expect(
          outcome.isApplied,
          `[${tc.tcId}] Mã giảm giá "${tc.input.couponCode}" không được phép áp dụng`,
        ).toBe(false);

        expect(
          outcome.grandTotal,
          `[${tc.tcId}] Tổng thanh toán phải giữ nguyên không giảm (${tc.expectedUiResult.finalAmount})`,
        ).toBe(tc.expectedUiResult.finalAmount);

        if (tc.expectedUiResult.expectedErrorSubstring) {
          expect(
            outcome.errorMessage,
            `[${tc.tcId}] Thông báo lỗi trên UI phải chứa cụm từ "${tc.expectedUiResult.expectedErrorSubstring}"`,
          ).toContain(tc.expectedUiResult.expectedErrorSubstring);
        }

        // Pattern 2: Component DOM visibility
        await expect(checkoutPage.couponErrorText).toBeVisible();
        await expect(checkoutPage.couponSuccessText).toBeHidden();
      }

      // 2. Kiểm chứng mã phản hồi API (Pattern 3: API Status)
      expect(
        outcome.apiStatus,
        `[${tc.tcId}] POST /api/apply-coupon phải trả về HTTP status ${tc.expectedApiStatus}`,
      ).toBe(tc.expectedApiStatus);

      // 3. Kiểm chứng độ bền vững trong Database (Pattern 4: Database/API Persistence)
      if (scopedUser && tc.expectedPersistence.orderCreated) {
        const orders = await dataManager.getUserOrders(scopedUser.token);
        expect(orders.length, `[${tc.tcId}] Phải tạo đơn hàng trong Database`).toBeGreaterThan(0);
        expect(
          orders[0].total_amount,
          `[${tc.tcId}] Tổng tiền đơn hàng lưu trong Database phải là ${tc.expectedPersistence.persistedOrderTotal}`,
        ).toBe(tc.expectedPersistence.persistedOrderTotal);
      }

      if (scopedUser && tc.precondition.couponCodeInDb) {
        const actualUsageCount = dataManager.getCouponUsageCountFromDb(
          scopedUser.id,
          tc.precondition.couponCodeInDb,
        );
        expect(
          actualUsageCount,
          `[${tc.tcId}] Số lượt sử dụng mã ${tc.precondition.couponCodeInDb} của user trong SQLite phải là ${tc.expectedPersistence.expectedUsageCountAfter}`,
        ).toBe(tc.expectedPersistence.expectedUsageCountAfter);
      }
    });
  }
});
