import { expect, type Dialog, type Locator, type Page } from '@playwright/test';
import { ENV_CONFIG } from '../playwright.config';

export interface ProfileFormValues {
  email: string;
  name: string;
  phone: string;
  shippingAddress: string;
  isEmailDisabled: boolean;
}

export interface ProfileSubmitOutcome {
  dialogMessage: string | null;
  apiStatus: number | null;
  apiBody: unknown;
  nameValidationMessage: string;
}

/**
 * Page Object cho trang Hồ sơ cá nhân Web User (`http://localhost:5173/profile`).
 * Ghi chú: Trang `/profile` của SUT hiện chỉ có các trường Email (disabled), Họ Tên,
 * Số điện thoại, Địa chỉ giao hàng và bảng Lịch sử đơn hàng (không có form đổi mật khẩu tại trang này).
 */
export class ProfilePage {
  readonly page: Page;
  readonly heading: Locator;
  readonly unauthenticatedPrompt: Locator;
  readonly profileForm: Locator;
  readonly emailInput: Locator;
  readonly nameInput: Locator;
  readonly phoneInput: Locator;
  readonly shippingAddressInput: Locator;
  readonly updateButton: Locator;
  readonly orderHistoryHeading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Hồ sơ của bạn' });
    this.unauthenticatedPrompt = page.getByText('Vui lòng đăng nhập');
    this.profileForm = page.locator('form').filter({
      has: page.getByRole('button', { name: 'Cập nhật' }),
    });
    this.emailInput = this.profileForm
      .locator('div', { has: page.locator('label', { hasText: 'Email (Không đổi)' }) })
      .getByRole('textbox');
    this.nameInput = this.profileForm
      .locator('div', { has: page.locator('label', { hasText: /^Họ Tên$/ }) })
      .getByRole('textbox');
    this.phoneInput = page.getByPlaceholder('VD: 0912345678');
    this.shippingAddressInput = page.getByPlaceholder('Nhập địa chỉ của bạn');
    this.updateButton = page.getByRole('button', { name: 'Cập nhật' });
    this.orderHistoryHeading = page.getByRole('heading', { name: 'Lịch sử đơn hàng' });
  }

  async gotoAuthenticated(): Promise<void> {
    await this.page.goto(`${ENV_CONFIG.WEB_BASE_URL}/profile`);
    await expect(this.heading).toBeVisible();
    await expect(this.emailInput).not.toHaveValue('');
  }

  async gotoUnauthenticated(): Promise<void> {
    await this.page.goto(`${ENV_CONFIG.WEB_BASE_URL}/profile`);
    await expect(this.unauthenticatedPrompt).toBeVisible();
  }

  async reloadAuthenticated(): Promise<void> {
    const meResponsePromise = this.page.waitForResponse(
      (res) => res.url().endsWith('/api/users/me') && res.request().method() === 'GET',
    );
    await this.page.reload();
    await meResponsePromise;
    await expect(this.heading).toBeVisible();
  }

  async readFormValues(): Promise<ProfileFormValues> {
    await expect(this.heading).toBeVisible();
    const [email, name, phone, shippingAddress, isEmailDisabled] = await Promise.all([
      this.emailInput.inputValue(),
      this.nameInput.inputValue(),
      this.phoneInput.inputValue(),
      this.shippingAddressInput.inputValue(),
      this.emailInput.isDisabled(),
    ]);
    return { email, name, phone, shippingAddress, isEmailDisabled };
  }

  async fillProfileForm(input: {
    name?: string;
    phone?: string;
    shippingAddress?: string;
  }): Promise<void> {
    if (input.name !== undefined) {
      await this.nameInput.fill(input.name);
    }
    if (input.phone !== undefined) {
      await this.phoneInput.fill(input.phone);
    }
    if (input.shippingAddress !== undefined) {
      await this.shippingAddressInput.fill(input.shippingAddress);
    }
  }

  /**
   * Bấm nút "Cập nhật" và thu thập đầy đủ:
   * - Thông điệp alert của trình duyệt (`Cập nhật thành công!` hoặc thông báo lỗi SĐT)
   * - HTTP status của `PUT /api/users/me` nếu request thực sự được gửi đi
   * - Thông điệp HTML5 validation của trường `Họ Tên` nếu bị trình duyệt chặn submit
   */
  async submitAndCaptureOutcome(): Promise<ProfileSubmitOutcome> {
    let dialogMessage: string | null = null;
    let apiStatus: number | null = null;
    let apiBody: unknown = null;

    let resolveDialog!: () => void;
    const dialogHandledPromise = new Promise<void>((resolve) => {
      resolveDialog = resolve;
    });

    const onDialog = async (dialog: Dialog) => {
      dialogMessage = dialog.message();
      await dialog.accept();
      resolveDialog();
    };

    const onResponse = async (res: import('@playwright/test').Response) => {
      if (res.url().endsWith('/api/users/me') && res.request().method() === 'PUT') {
        apiStatus = res.status();
        try {
          apiBody = await res.json();
        } catch {
          apiBody = null;
        }
      }
    };

    this.page.once('dialog', onDialog);
    this.page.on('response', onResponse);

    try {
      await this.updateButton.click();

      const nameValidationMessage = await this.nameInput.evaluate(
        (el) => (el as HTMLInputElement).validationMessage,
      );

      if (!nameValidationMessage) {
        await dialogHandledPromise;
      }

      return {
        dialogMessage,
        apiStatus,
        apiBody,
        nameValidationMessage,
      };
    } finally {
      this.page.off('dialog', onDialog);
      this.page.off('response', onResponse);
    }
  }
}
