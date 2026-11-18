import { expect, type Dialog, type Locator, type Page } from '@playwright/test';

export interface ProductFormInput {
  name?: string;
  price?: string;
  description?: string;
  imageUrl?: string;
  categoryId?: string;
}

export interface ProductRowView {
  name: string;
  priceText: string;
  imageAlt: string;
}

export interface AdminMutationOutcome {
  submitted: boolean;
  apiStatus: number | null;
  apiBody: Record<string, unknown> | null;
  dialogMessage: string | null;
  nameValidationMessage: string;
  priceValidationMessage: string;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Page Object cho trang Quản lý Sản phẩm trên Web Admin (`http://localhost:5174` -> tab `Sản phẩm`).
 */
export class AdminProductsPage {
  readonly page: Page;
  readonly sidebarProductsTab: Locator;
  readonly sectionHeading: Locator;
  readonly productForm: Locator;
  readonly formModeHeading: Locator;
  readonly nameInput: Locator;
  readonly priceInput: Locator;
  readonly imageUrlInput: Locator;
  readonly descriptionInput: Locator;
  readonly categorySelect: Locator;
  readonly saveProductButton: Locator;
  readonly cancelEditButton: Locator;
  readonly productsTable: Locator;
  readonly productRows: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sidebarProductsTab = page.getByRole('listitem').filter({ hasText: /^Sản phẩm$/ });
    this.sectionHeading = page.getByRole('heading', { name: 'Quản lý Sản phẩm' });

    this.productForm = page.locator('form').filter({
      has: page.getByRole('button', { name: 'Lưu sản phẩm' }),
    });
    this.formModeHeading = this.productForm.getByRole('heading', { level: 3 });
    this.nameInput = this.productForm.getByPlaceholder('Tên sản phẩm');
    this.priceInput = this.productForm.getByPlaceholder('Giá tiền');
    this.imageUrlInput = this.productForm.getByPlaceholder('URL Ảnh');
    this.descriptionInput = this.productForm.getByPlaceholder('Mô tả');
    this.categorySelect = this.productForm.getByRole('combobox');
    this.saveProductButton = this.productForm.getByRole('button', { name: 'Lưu sản phẩm' });
    this.cancelEditButton = this.productForm.getByRole('button', { name: 'Hủy sửa' });

    // Phân biệt bảng sản phẩm chính với bảng xem trước CSV nhờ cột tiêu đề "Tên SP"
    this.productsTable = page.getByRole('table').filter({
      has: page.getByRole('columnheader', { name: 'Tên SP' }),
    });
    this.productRows = this.productsTable.locator('tbody tr');
  }

  async openProductsTab(): Promise<void> {
    await this.sidebarProductsTab.click();
    await expect(this.sectionHeading).toBeVisible();
    await expect(this.productsTable).toBeVisible();
  }

  async reloadAndOpenProductsTab(): Promise<void> {
    const productsLoadedPromise = this.page.waitForResponse(
      (res) => res.url().endsWith('/api/products') && res.request().method() === 'GET',
    );
    await this.page.reload();
    await productsLoadedPromise;
    await this.openProductsTab();
  }

  /**
   * Định vị dòng sản phẩm theo khớp chính xác tuyệt đối nội dung cột "Tên SP" (cột thứ 2),
   * tránh khớp nhầm chuỗi con (ví dụ tên "A" với "AirPods" hoặc "Product A" với "Product A edited").
   */
  rowByExactName(productName: string): Locator {
    const exactRegex = new RegExp(`^${escapeRegExp(productName)}$`);
    return this.productRows.filter({
      has: this.page.locator('td:nth-child(2)', { hasText: exactRegex }),
    });
  }

  async fillProductForm(input: ProductFormInput): Promise<void> {
    if (input.name !== undefined) {
      await this.nameInput.fill(input.name);
    }
    if (input.price !== undefined) {
      await this.priceInput.fill(input.price);
    }
    if (input.imageUrl !== undefined) {
      await this.imageUrlInput.fill(input.imageUrl);
    }
    if (input.description !== undefined) {
      await this.descriptionInput.fill(input.description);
    }
    if (input.categoryId !== undefined) {
      await this.categorySelect.selectOption(String(input.categoryId));
    }
  }

  async submitCreateProduct(input: ProductFormInput): Promise<AdminMutationOutcome> {
    await expect(this.formModeHeading).toHaveText('Thêm sản phẩm mới');
    await this.fillProductForm(input);

    let dialogMessage: string | null = null;
    const onDialog = async (dialog: Dialog) => {
      dialogMessage = dialog.message();
      await dialog.accept();
    };
    this.page.once('dialog', onDialog);

    try {
      const [nameValid, priceValid] = await Promise.all([
        this.nameInput.evaluate((el) => (el as HTMLInputElement).checkValidity()),
        this.priceInput.evaluate((el) => (el as HTMLInputElement).checkValidity()),
      ]);

      if (!nameValid || !priceValid) {
        await this.saveProductButton.click();
        const [nameValidationMessage, priceValidationMessage] = await Promise.all([
          this.nameInput.evaluate((el) => (el as HTMLInputElement).validationMessage),
          this.priceInput.evaluate((el) => (el as HTMLInputElement).validationMessage),
        ]);
        return {
          submitted: false,
          apiStatus: null,
          apiBody: null,
          dialogMessage,
          nameValidationMessage,
          priceValidationMessage,
        };
      }

      const postPromise = this.page.waitForResponse(
        (res) => res.url().endsWith('/api/products') && res.request().method() === 'POST',
      );
      const refreshGetPromise = this.page
        .waitForResponse(
          (res) => res.url().endsWith('/api/products') && res.request().method() === 'GET',
          { timeout: 5_000 },
        )
        .catch(() => null);

      await this.saveProductButton.click();
      const postRes = await postPromise;
      if (postRes.ok()) {
        await refreshGetPromise;
      }

      let apiBody: Record<string, unknown> | null = null;
      try {
        apiBody = (await postRes.json()) as Record<string, unknown>;
      } catch {
        apiBody = null;
      }

      return {
        submitted: true,
        apiStatus: postRes.status(),
        apiBody,
        dialogMessage,
        nameValidationMessage: '',
        priceValidationMessage: '',
      };
    } finally {
      this.page.off('dialog', onDialog);
    }
  }

  async startEditProductByName(targetName: string): Promise<void> {
    const targetRow = this.rowByExactName(targetName).first();
    await expect(targetRow).toBeVisible();
    await targetRow.getByRole('button', { name: 'Sửa' }).click();
    await expect(this.formModeHeading).toHaveText('Sửa sản phẩm');
  }

  async submitEditProduct(input: ProductFormInput): Promise<AdminMutationOutcome> {
    await expect(this.formModeHeading).toHaveText('Sửa sản phẩm');
    await this.fillProductForm(input);

    let dialogMessage: string | null = null;
    let resolveDialog!: () => void;
    const dialogDone = new Promise<void>((resolve) => {
      resolveDialog = resolve;
    });

    const onDialog = async (dialog: Dialog) => {
      dialogMessage = dialog.message();
      await dialog.accept();
      resolveDialog();
    };
    this.page.once('dialog', onDialog);

    try {
      const [nameValid, priceValid] = await Promise.all([
        this.nameInput.evaluate((el) => (el as HTMLInputElement).checkValidity()),
        this.priceInput.evaluate((el) => (el as HTMLInputElement).checkValidity()),
      ]);

      if (!nameValid || !priceValid) {
        await this.saveProductButton.click();
        const [nameValidationMessage, priceValidationMessage] = await Promise.all([
          this.nameInput.evaluate((el) => (el as HTMLInputElement).validationMessage),
          this.priceInput.evaluate((el) => (el as HTMLInputElement).validationMessage),
        ]);
        return {
          submitted: false,
          apiStatus: null,
          apiBody: null,
          dialogMessage,
          nameValidationMessage,
          priceValidationMessage,
        };
      }

      const putPromise = this.page.waitForResponse(
        (res) => /\/api\/products\/\d+$/.test(res.url()) && res.request().method() === 'PUT',
      );
      await this.saveProductButton.click();
      const putRes = await putPromise;
      await dialogDone;

      let apiBody: Record<string, unknown> | null = null;
      try {
        apiBody = (await putRes.json()) as Record<string, unknown>;
      } catch {
        apiBody = null;
      }

      return {
        submitted: true,
        apiStatus: putRes.status(),
        apiBody,
        dialogMessage,
        nameValidationMessage: '',
        priceValidationMessage: '',
      };
    } finally {
      this.page.off('dialog', onDialog);
    }
  }

  async deleteProductByName(targetName: string): Promise<{ apiStatus: number }> {
    const targetRow = this.rowByExactName(targetName).first();
    await expect(targetRow).toBeVisible();

    const deletePromise = this.page.waitForResponse(
      (res) => /\/api\/products\/\d+$/.test(res.url()) && res.request().method() === 'DELETE',
    );
    const refreshPromise = this.page.waitForResponse(
      (res) => res.url().endsWith('/api/products') && res.request().method() === 'GET',
    );

    await targetRow.getByRole('button', { name: 'Xóa' }).click();
    const deleteRes = await deletePromise;
    if (deleteRes.ok()) {
      await refreshPromise;
    }

    return { apiStatus: deleteRes.status() };
  }

  async readRowByName(productName: string): Promise<ProductRowView | null> {
    const row = this.rowByExactName(productName);
    if ((await row.count()) === 0) {
      return null;
    }
    const first = row.first();
    const [name, priceText, imageAlt] = await Promise.all([
      first.locator('td').nth(1).innerText(),
      first.locator('td').nth(2).innerText(),
      first.getByRole('img').getAttribute('alt'),
    ]);
    return {
      name: name.trim(),
      priceText: priceText.trim(),
      imageAlt: imageAlt ?? '',
    };
  }

  async readAllRows(): Promise<ProductRowView[]> {
    const count = await this.productRows.count();
    const rows: ProductRowView[] = [];
    for (let i = 0; i < count; i++) {
      const r = this.productRows.nth(i);
      const [name, priceText, imageAlt] = await Promise.all([
        r.locator('td').nth(1).innerText(),
        r.locator('td').nth(2).innerText(),
        r.getByRole('img').getAttribute('alt'),
      ]);
      rows.push({
        name: name.trim(),
        priceText: priceText.trim(),
        imageAlt: imageAlt ?? '',
      });
    }
    return rows;
  }
}
