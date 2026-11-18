import { expect, type Locator, type Page } from '@playwright/test';
import { ENV_CONFIG } from '../playwright.config';

/**
 * Page Object dùng chung cho đăng nhập phân hệ Web User (:5173/login)
 * và phân hệ Web Admin (:5174).
 */
export class LoginPage {
  readonly page: Page;

  // Locators — Web User (:5173/login)
  readonly userLoginForm: Locator;
  readonly userEmailInput: Locator;
  readonly userPasswordInput: Locator;
  readonly userSignInButton: Locator;
  readonly userErrorBanner: Locator;
  readonly headerProfileGreeting: Locator;
  readonly headerLogoutButton: Locator;

  // Locators — Web Admin (:5174)
  readonly adminLoginHeading: Locator;
  readonly adminEmailInput: Locator;
  readonly adminPasswordInput: Locator;
  readonly adminLoginButton: Locator;
  readonly adminBrandHeading: Locator;
  readonly adminLogoutItem: Locator;

  constructor(page: Page) {
    this.page = page;

    // Trên Login.jsx, thẻ <label> không có htmlFor/id, nên định vị qua khối chứa nhãn tương ứng
    this.userLoginForm = page.locator('form').filter({
      has: page.getByRole('button', { name: 'Sign In' }),
    });
    this.userEmailInput = this.userLoginForm
      .locator('div', { has: page.locator('label', { hasText: /^Username$/ }) })
      .getByRole('textbox');
    this.userPasswordInput = this.userLoginForm
      .locator('div', { has: page.locator('label', { hasText: /^Mật khẩu$/ }) })
      .getByRole('textbox');
    this.userSignInButton = page.getByRole('button', { name: 'Sign In' });
    this.userErrorBanner = page.locator('div.bg-red-100');
    this.headerProfileGreeting = page.getByRole('link', { name: /Chào,/ });
    this.headerLogoutButton = page.getByRole('button', { name: 'Thoát' });

    // Trên frontend-admin/src/App.jsx
    this.adminLoginHeading = page.getByRole('heading', { name: 'Admin Login' });
    this.adminEmailInput = page.getByPlaceholder('Email');
    this.adminPasswordInput = page.getByPlaceholder('Password');
    this.adminLoginButton = page.getByRole('button', { name: 'Login' });
    this.adminBrandHeading = page.getByRole('heading', { name: 'EShop Admin' });
    this.adminLogoutItem = page.getByRole('listitem').filter({ hasText: /^Đăng xuất$/ });
  }

  async gotoUserLogin(): Promise<void> {
    await this.page.goto(`${ENV_CONFIG.WEB_BASE_URL}/login`);
    await expect(this.userSignInButton).toBeVisible();
  }

  async loginAsUser(email: string, password: string): Promise<void> {
    await this.gotoUserLogin();
    await this.userEmailInput.fill(email);
    await this.userPasswordInput.fill(password);

    const loginResponsePromise = this.page.waitForResponse(
      (res) => res.url().endsWith('/api/login') && res.request().method() === 'POST',
    );
    await this.userSignInButton.click();
    const loginRes = await loginResponsePromise;
    expect(loginRes.status(), 'User login API should return HTTP 200').toBe(200);

    await expect(this.headerProfileGreeting).toBeVisible();
  }

  async clearUserSession(): Promise<void> {
    await this.page.goto(`${ENV_CONFIG.WEB_BASE_URL}/login`);
    await this.page.evaluate(() => {
      localStorage.removeItem('token');
    });
  }

  async gotoAdmin(): Promise<void> {
    await this.page.goto(ENV_CONFIG.ADMIN_BASE_URL);
  }

  async loginAsAdmin(
    email: string = ENV_CONFIG.ADMIN_EMAIL,
    password: string = ENV_CONFIG.ADMIN_PASSWORD,
  ): Promise<void> {
    await this.gotoAdmin();

    if (await this.adminBrandHeading.isVisible()) {
      return;
    }

    await expect(this.adminLoginHeading).toBeVisible();
    await this.adminEmailInput.fill(email);
    await this.adminPasswordInput.fill(password);

    const loginResponsePromise = this.page.waitForResponse(
      (res) => res.url().endsWith('/api/login') && res.request().method() === 'POST',
    );
    await this.adminLoginButton.click();
    const loginRes = await loginResponsePromise;
    expect(loginRes.status(), 'Admin login API should return HTTP 200').toBe(200);

    await expect(this.adminBrandHeading).toBeVisible();
  }
}
