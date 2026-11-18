import { expect, type Page } from '@playwright/test';

// Home.jsx dùng placeholder cho ô tìm kiếm và một nút submit có tên "Tìm".
export class CatalogSearchPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/');
    await expect(this.page.getByRole('heading', { name: 'Danh sách sản phẩm' })).toBeVisible();
  }

  async search(term: string) {
    const field = this.page.getByPlaceholder('Tìm kiếm...', { exact: true });
    await field.fill(term);
    await expect(field).toHaveValue(term);

    const response = this.page.waitForResponse(response => {
      const url = new URL(response.url());
      return response.request().method() === 'GET' &&
        url.pathname === '/api/products' && url.searchParams.get('search') === term;
    });
    await this.page.getByRole('button', { name: 'Tìm', exact: true }).click();
    return await response;
  }
}
