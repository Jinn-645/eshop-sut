import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ProfilePage } from '../pages/profile.page';
import { CheckoutPage } from '../pages/checkout.page';
import { AdminProductsPage } from '../pages/admin-products.page';
import {
  TestDataManager,
  type ProductRecord,
  type TestUserSession,
} from '../scripts/prepare-test-data';

export interface ScopedProductFixtures {
  productA: ProductRecord;
  productB: ProductRecord;
}

export interface Hw04Fixtures {
  dataManager: TestDataManager;
  runPrefix: string;
  loginPage: LoginPage;
  profilePage: ProfilePage;
  checkoutPage: CheckoutPage;
  adminProductsPage: AdminProductsPage;
  createScopedUser: (options?: {
    name?: string;
    phone?: string;
    shipping_address?: string;
  }) => Promise<TestUserSession>;
  withRunPrefix: (baseName: string, preserveExactLength?: boolean) => string;
}

export const test = base.extend<Hw04Fixtures>({
  dataManager: async ({}, use) => {
    const manager = new TestDataManager();
    await use(manager);
  },

  runPrefix: async ({ browserName }, use, testInfo) => {
    const shortId = `${Date.now().toString(36).slice(-4)}${testInfo.workerIndex}`;
    await use(`[${browserName}-${shortId}]`);
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  adminProductsPage: async ({ page }, use) => {
    await use(new AdminProductsPage(page));
  },

  createScopedUser: async ({ dataManager, browserName }, use, testInfo) => {
    const createdUserIds: number[] = [];

    const factory = async (options?: {
      name?: string;
      phone?: string;
      shipping_address?: string;
    }): Promise<TestUserSession> => {
      const session = await dataManager.createIsolatedUser({
        tag: `${browserName}w${testInfo.workerIndex}`,
        name: options?.name,
        phone: options?.phone,
        shipping_address: options?.shipping_address,
      });
      createdUserIds.push(session.id);
      return session;
    };

    await use(factory);

    for (const userId of createdUserIds) {
      await dataManager.cleanupIsolatedUser(userId);
    }
  },

  withRunPrefix: async ({ dataManager, runPrefix }, use) => {
    const initialProducts = await dataManager.getAllProducts();
    const initialIds = new Set(initialProducts.map((p) => p.id));

    const applyPrefix = (baseName: string, preserveExactLength = false): string => {
      if (preserveExactLength || baseName.length === 0) {
        return baseName;
      }
      return `${runPrefix} ${baseName}`;
    };

    await use(applyPrefix);

    // Tự động xóa toàn bộ sản phẩm tạm sinh ra trong ca kiểm thử để bảo toàn dữ liệu gốc
    await dataManager.cleanupNewProductsSince(initialIds);
  },
});

export { expect };
