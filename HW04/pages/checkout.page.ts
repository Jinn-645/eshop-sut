import { expect, type Dialog, type Locator, type Page } from '@playwright/test';
import { ENV_CONFIG } from '../playwright.config';

export interface CouponApplyOutcome {
  apiStatus: number | null;
  apiBody: Record<string, unknown> | null;
  isApplied: boolean;
  successMessage: string | null;
  errorMessage: string | null;
  discountAmount: number | null;
  couponFinalAmount: number | null;
  grandTotal: number;
}

export interface CheckoutConfirmOutcome {
  checkoutApiStatus: number | null;
  couponUsageApiStatus: number | null;
  dialogMessage: string | null;
  isSuccessVisible: boolean;
}

/**
 * Chuyển chuỗi tiền tệ hiển thị (VD: "550,000 ₫", "550.000 VND", "-4,500,000 ₫")
 * về số nguyên VND chính xác trên mọi locale của Chromium / Firefox / WebKit.
 */
export function parseVndAmount(rawText: string): number {
  const match = rawText.match(/-?\d[\d.,]*/);
  if (!match) {
    throw new Error(`Cannot parse VND amount from "${rawText}"`);
  }
  const normalized = match[0].replace(/[.,]/g, '');
  return Number(normalized);
}

/**
 * Page Object bao phủ luồng Trang chủ -> Giỏ hàng -> Thanh toán & Mã giảm giá (`FR-09`).
 */
export class CheckoutPage {
  readonly page: Page;

  // Header & Home (:5173/)
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly navCartLink: Locator;

  // Cart (:5173/cart)
  readonly cartHeading: Locator;
  readonly emptyCartHeading: Locator;
  readonly cartSubtotalText: Locator;
  readonly proceedToCheckoutButton: Locator;

  // Checkout (:5173/checkout)
  readonly checkoutHeading: Locator;
  readonly editableTotalSpinbutton: Locator;
  readonly couponSection: Locator;
  readonly couponCodeInput: Locator;
  readonly applyCouponButton: Locator;
  readonly couponErrorText: Locator;
  readonly couponSuccessText: Locator;
  readonly discountAmountStrong: Locator;
  readonly couponFinalAmountStrong: Locator;
  readonly grandTotalBanner: Locator;
  readonly confirmCheckoutButton: Locator;
  readonly checkoutSuccessHeading: Locator;

  constructor(page: Page) {
    this.page = page;

    this.searchInput = page.getByPlaceholder('Tìm kiếm...');
    this.searchButton = page.getByRole('button', { name: 'Tìm' });
    this.navCartLink = page.getByRole('link', { name: 'Giỏ hàng' });

    this.cartHeading = page.getByRole('heading', { name: 'Giỏ Hàng' });
    this.emptyCartHeading = page.getByRole('heading', { name: 'Giỏ hàng của bạn đang trống' });
    this.cartSubtotalText = page.getByText(/^Tổng tạm tính:/);
    this.proceedToCheckoutButton = page.getByRole('button', { name: 'Tiến hành thanh toán' });

    this.checkoutHeading = page.getByRole('heading', { name: 'Xác Nhận Đơn Hàng' });
    this.editableTotalSpinbutton = page.getByRole('spinbutton');
    this.couponSection = page.locator('div.bg-gray-50').filter({ hasText: 'Mã Giảm Giá' });
    this.couponCodeInput = page.getByPlaceholder('Nhập mã giảm giá...');
    this.applyCouponButton = page.getByRole('button', { name: 'Áp dụng' });
    this.couponErrorText = this.couponSection.locator('p.text-red-600');
    this.couponSuccessText = this.couponSection.getByText(/^✅/);
    this.discountAmountStrong = this.couponSection
      .locator('p', { hasText: 'Tiết kiệm:' })
      .locator('strong');
    this.couponFinalAmountStrong = this.couponSection
      .locator('p', { hasText: 'Thành tiền:' })
      .locator('strong');
    this.grandTotalBanner = page.getByText(/^Tổng thanh toán:/);
    this.confirmCheckoutButton = page.getByRole('button', { name: 'Xác Nhận Thanh Toán' });
    this.checkoutSuccessHeading = page.getByRole('heading', { name: 'Thanh toán thành công!' });
  }

  productCardByExactName(productName: string): Locator {
    return this.page.locator('div.border.rounded').filter({
      has: this.page.getByRole('heading', { level: 2, name: productName, exact: true }),
    });
  }

  async addProductFromHomeToCart(productName: string, quantity: number = 1): Promise<void> {
    await this.page.goto(`${ENV_CONFIG.WEB_BASE_URL}/`);
    const card = this.productCardByExactName(productName);
    await expect(card).toBeVisible();

    const addButton = card.getByRole('button', { name: 'Thêm vào giỏ' });
    for (let i = 0; i < quantity; i++) {
      await addButton.click();
    }
  }

  async openCartAndReadSubtotal(): Promise<number> {
    await this.navCartLink.click();
    await expect(this.cartHeading).toBeVisible();
    const rawSubtotal = await this.cartSubtotalText.innerText();
    return parseVndAmount(rawSubtotal);
  }

  async proceedToCheckout(): Promise<void> {
    await this.proceedToCheckoutButton.click();
    await expect(this.checkoutHeading).toBeVisible();
  }

  async addProductAndNavigateToCheckout(
    productName: string,
    quantity: number = 1,
  ): Promise<number> {
    await this.addProductFromHomeToCart(productName, quantity);
    const subtotal = await this.openCartAndReadSubtotal();
    await this.proceedToCheckout();
    return subtotal;
  }

  async gotoCheckoutDirectly(overrideTotal?: number): Promise<boolean> {
    await this.page.goto(`${ENV_CONFIG.WEB_BASE_URL}/checkout`);
    const isCheckoutRendered = await this.checkoutHeading.isVisible();
    if (isCheckoutRendered && overrideTotal !== undefined) {
      await this.editableTotalSpinbutton.fill(String(overrideTotal));
    }
    return isCheckoutRendered;
  }

  async readGrandTotal(): Promise<number> {
    const raw = await this.grandTotalBanner.innerText();
    return parseVndAmount(raw);
  }

  async applyCouponAndCapture(couponCode: string): Promise<CouponApplyOutcome> {
    await this.couponCodeInput.fill(couponCode);

    if (await this.applyCouponButton.isDisabled()) {
      return {
        apiStatus: null,
        apiBody: null,
        isApplied: false,
        successMessage: null,
        errorMessage: null,
        discountAmount: null,
        couponFinalAmount: null,
        grandTotal: await this.readGrandTotal(),
      };
    }

    const responsePromise = this.page.waitForResponse(
      (res) => res.url().endsWith('/api/apply-coupon') && res.request().method() === 'POST',
    );
    await this.applyCouponButton.click();
    const res = await responsePromise;

    let apiBody: Record<string, unknown> | null = null;
    try {
      apiBody = (await res.json()) as Record<string, unknown>;
    } catch {
      apiBody = null;
    }

    // Đợi UI cập nhật kết quả thành công hoặc thông báo lỗi
    await expect(this.couponSuccessText.or(this.couponErrorText)).toBeVisible();

    const isApplied = await this.couponSuccessText.isVisible();
    let successMessage: string | null = null;
    let errorMessage: string | null = null;
    let discountAmount: number | null = null;
    let couponFinalAmount: number | null = null;

    if (isApplied) {
      successMessage = await this.couponSuccessText.innerText();
      discountAmount = parseVndAmount(await this.discountAmountStrong.innerText());
      couponFinalAmount = parseVndAmount(await this.couponFinalAmountStrong.innerText());
    } else if (await this.couponErrorText.isVisible()) {
      errorMessage = await this.couponErrorText.innerText();
    }

    const grandTotal = await this.readGrandTotal();

    return {
      apiStatus: res.status(),
      apiBody,
      isApplied,
      successMessage,
      errorMessage,
      discountAmount,
      couponFinalAmount,
      grandTotal,
    };
  }

  async confirmCheckoutAndCapture(): Promise<CheckoutConfirmOutcome> {
    let checkoutApiStatus: number | null = null;
    let couponUsageApiStatus: number | null = null;
    let dialogMessage: string | null = null;

    const onDialog = async (dialog: Dialog) => {
      dialogMessage = dialog.message();
      await dialog.accept();
    };
    const onResponse = (res: import('@playwright/test').Response) => {
      if (res.url().endsWith('/api/checkout') && res.request().method() === 'POST') {
        checkoutApiStatus = res.status();
      }
      if (res.url().endsWith('/api/coupon-usage') && res.request().method() === 'POST') {
        couponUsageApiStatus = res.status();
      }
    };

    this.page.once('dialog', onDialog);
    this.page.on('response', onResponse);

    try {
      const checkoutResPromise = this.page.waitForResponse(
        (res) => res.url().endsWith('/api/checkout') && res.request().method() === 'POST',
      );
      await this.confirmCheckoutButton.click();
      const checkoutRes = await checkoutResPromise;

      if (checkoutRes.ok()) {
        await expect(this.checkoutSuccessHeading).toBeVisible();
      }

      return {
        checkoutApiStatus,
        couponUsageApiStatus,
        dialogMessage,
        isSuccessVisible: await this.checkoutSuccessHeading.isVisible(),
      };
    } finally {
      this.page.off('dialog', onDialog);
      this.page.off('response', onResponse);
    }
  }
}
