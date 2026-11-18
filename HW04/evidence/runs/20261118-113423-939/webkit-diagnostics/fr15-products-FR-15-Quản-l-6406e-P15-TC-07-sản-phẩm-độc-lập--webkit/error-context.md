# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr15-products.spec.ts >> FR-15: Quản lý sản phẩm CRUD - Web Admin (Refined Data-Driven) >> HW04-FR15-TC05 [positive] - Xóa sản phẩm độc lập A trên Web Admin và kiểm chứng biến mất bền vững sau reload (SRS FR-15 (Delete CRUD) / đối chiếu P15-TC-07 (sản phẩm độc lập))
- Location: tests\fr15-products.spec.ts:79:5

# Error details

```
TimeoutError: locator.innerText: Timeout 15000ms exceeded.
Call log:
  - waiting for getByRole('table').filter({ has: getByRole('columnheader', { name: 'Tên SP' }) }).locator('tbody tr').filter({ has: locator('td:nth-child(2)').filter({ hasText: /^P15 Product A$/ }) }).first().locator('td').nth(1)

```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - generic [ref=f1e4]:
    - heading "EShop Admin" [level=1] [ref=f1e5]
    - list [ref=f1e6]:
      - listitem [ref=f1e7] [cursor=pointer]: Dashboard
      - listitem [ref=f1e8] [cursor=pointer]: Danh mục
      - listitem [ref=f1e9] [cursor=pointer]: Sản phẩm
      - listitem [ref=f1e10] [cursor=pointer]: Mã Giảm Giá
      - listitem [ref=f1e11] [cursor=pointer]: Đơn hàng
      - listitem [ref=f1e12] [cursor=pointer]: Người dùng
      - listitem [ref=f1e13] [cursor=pointer]: Đăng xuất
  - generic [ref=f1e15]:
    - heading "Quản lý Sản phẩm" [level=2] [ref=f1e16]
    - generic [ref=f1e17]:
      - generic [ref=f1e18]:
        - heading "📂 Import sản phẩm từ CSV" [level=3] [ref=f1e19]
        - link "Tải file mẫu (template.csv)" [ref=f1e20]:
          - /url: data:text/csv;charset=utf-8,…
      - generic [ref=f1e21]:
        - button "Choose File" [ref=f1e22]
        - button "Import 0 sản phẩm" [disabled] [ref=f1e23]
    - generic [ref=f1e24]:
      - heading "Thêm sản phẩm mới" [level=3] [ref=f1e25]
      - generic [ref=f1e26]:
        - textbox "Tên sản phẩm" [ref=f1e27]
        - spinbutton "Giá tiền" [ref=f1e28]
        - textbox "URL Ảnh" [ref=f1e29]
        - textbox "Mô tả" [ref=f1e30]
        - combobox [ref=f1e31]:
          - option "Điện thoại" [selected]
          - option "Laptop"
          - option "Phụ kiện"
      - button "Lưu sản phẩm" [ref=f1e32] [cursor=pointer]
    - table [ref=f1e33]:
      - rowgroup [ref=f1e34]:
        - row [ref=f1e35]:
          - columnheader "Ảnh" [ref=f1e36]
          - columnheader "Tên SP" [ref=f1e37]
          - columnheader "Giá" [ref=f1e38]
          - columnheader "Hành động" [ref=f1e39]
      - rowgroup [ref=f1e40]:
        - row [ref=f1e41]:
          - cell [ref=f1e42]:
            - img "iPhone 15 Pro Max" [ref=f1e43]
          - cell "iPhone 15 Pro Max" [ref=f1e44]
          - cell "30000000 ₫" [ref=f1e45]
          - cell [ref=f1e46]:
            - button "Sửa" [ref=f1e47] [cursor=pointer]
            - button "Xóa" [ref=f1e48] [cursor=pointer]
        - row [ref=f1e49]:
          - cell [ref=f1e50]:
            - img "Samsung Galaxy S24 Ultra" [ref=f1e51]
          - cell "Samsung Galaxy S24 Ultra" [ref=f1e52]
          - cell "28000000 ₫" [ref=f1e53]
          - cell [ref=f1e54]:
            - button "Sửa" [ref=f1e55] [cursor=pointer]
            - button "Xóa" [ref=f1e56] [cursor=pointer]
        - row [ref=f1e57]:
          - cell [ref=f1e58]:
            - img "MacBook Pro M3" [ref=f1e59]
          - cell "MacBook Pro M3" [ref=f1e60]
          - cell "45000000 ₫" [ref=f1e61]
          - cell [ref=f1e62]:
            - button "Sửa" [ref=f1e63] [cursor=pointer]
            - button "Xóa" [ref=f1e64] [cursor=pointer]
        - row [ref=f1e65]:
          - cell [ref=f1e66]:
            - img "Tai nghe AirPods Pro 2" [ref=f1e67]
          - cell "Tai nghe AirPods Pro 2" [ref=f1e68]
          - cell "6000000 ₫" [ref=f1e69]
          - cell [ref=f1e70]:
            - button "Sửa" [ref=f1e71] [cursor=pointer]
            - button "Xóa" [ref=f1e72] [cursor=pointer]
        - row [ref=f1e73]:
          - cell [ref=f1e74]:
            - img "Bàn phím cơ Keychron Q1" [ref=f1e75]
          - cell "Bàn phím cơ Keychron Q1" [ref=f1e76]
          - cell "4000000 ₫" [ref=f1e77]
          - cell [ref=f1e78]:
            - button "Sửa" [ref=f1e79] [cursor=pointer]
            - button "Xóa" [ref=f1e80] [cursor=pointer]
        - row [ref=f1e81]:
          - cell [ref=f1e82]:
            - img "P15 Product B" [ref=f1e83]
          - cell "P15 Product B" [ref=f1e84]
          - cell "200000 ₫" [ref=f1e85]
          - cell [ref=f1e86]:
            - button "Sửa" [ref=f1e87] [cursor=pointer]
            - button "Xóa" [ref=f1e88] [cursor=pointer]
```

# Test source

```ts
  186 |   async startEditProductByName(targetName: string): Promise<void> {
  187 |     const targetRow = this.rowByExactName(targetName).first();
  188 |     await expect(targetRow).toBeVisible();
  189 |     await targetRow.getByRole('button', { name: 'Sửa' }).click();
  190 |     await expect(this.formModeHeading).toHaveText('Sửa sản phẩm');
  191 |   }
  192 | 
  193 |   async submitEditProduct(input: ProductFormInput): Promise<AdminMutationOutcome> {
  194 |     await expect(this.formModeHeading).toHaveText('Sửa sản phẩm');
  195 |     await this.fillProductForm(input);
  196 | 
  197 |     let dialogMessage: string | null = null;
  198 |     let resolveDialog!: () => void;
  199 |     const dialogDone = new Promise<void>((resolve) => {
  200 |       resolveDialog = resolve;
  201 |     });
  202 | 
  203 |     const onDialog = async (dialog: Dialog) => {
  204 |       dialogMessage = dialog.message();
  205 |       await dialog.accept();
  206 |       resolveDialog();
  207 |     };
  208 |     this.page.once('dialog', onDialog);
  209 | 
  210 |     try {
  211 |       const [nameValid, priceValid] = await Promise.all([
  212 |         this.nameInput.evaluate((el) => (el as HTMLInputElement).checkValidity()),
  213 |         this.priceInput.evaluate((el) => (el as HTMLInputElement).checkValidity()),
  214 |       ]);
  215 | 
  216 |       if (!nameValid || !priceValid) {
  217 |         await this.saveProductButton.click();
  218 |         const [nameValidationMessage, priceValidationMessage] = await Promise.all([
  219 |           this.nameInput.evaluate((el) => (el as HTMLInputElement).validationMessage),
  220 |           this.priceInput.evaluate((el) => (el as HTMLInputElement).validationMessage),
  221 |         ]);
  222 |         return {
  223 |           submitted: false,
  224 |           apiStatus: null,
  225 |           apiBody: null,
  226 |           dialogMessage,
  227 |           nameValidationMessage,
  228 |           priceValidationMessage,
  229 |         };
  230 |       }
  231 | 
  232 |       const putPromise = this.page.waitForResponse(
  233 |         (res) => /\/api\/products\/\d+$/.test(res.url()) && res.request().method() === 'PUT',
  234 |       );
  235 |       await this.saveProductButton.click();
  236 |       const putRes = await putPromise;
  237 |       await dialogDone;
  238 | 
  239 |       let apiBody: Record<string, unknown> | null = null;
  240 |       try {
  241 |         apiBody = (await putRes.json()) as Record<string, unknown>;
  242 |       } catch {
  243 |         apiBody = null;
  244 |       }
  245 | 
  246 |       return {
  247 |         submitted: true,
  248 |         apiStatus: putRes.status(),
  249 |         apiBody,
  250 |         dialogMessage,
  251 |         nameValidationMessage: '',
  252 |         priceValidationMessage: '',
  253 |       };
  254 |     } finally {
  255 |       this.page.off('dialog', onDialog);
  256 |     }
  257 |   }
  258 | 
  259 |   async deleteProductByName(targetName: string): Promise<{ apiStatus: number }> {
  260 |     const targetRow = this.rowByExactName(targetName).first();
  261 |     await expect(targetRow).toBeVisible();
  262 | 
  263 |     const deletePromise = this.page.waitForResponse(
  264 |       (res) => /\/api\/products\/\d+$/.test(res.url()) && res.request().method() === 'DELETE',
  265 |     );
  266 |     const refreshPromise = this.page.waitForResponse(
  267 |       (res) => res.url().endsWith('/api/products') && res.request().method() === 'GET',
  268 |     );
  269 | 
  270 |     await targetRow.getByRole('button', { name: 'Xóa' }).click();
  271 |     const deleteRes = await deletePromise;
  272 |     if (deleteRes.ok()) {
  273 |       await refreshPromise;
  274 |     }
  275 | 
  276 |     return { apiStatus: deleteRes.status() };
  277 |   }
  278 | 
  279 |   async readRowByName(productName: string): Promise<ProductRowView | null> {
  280 |     const row = this.rowByExactName(productName);
  281 |     if ((await row.count()) === 0) {
  282 |       return null;
  283 |     }
  284 |     const first = row.first();
  285 |     const [name, priceText, imageAlt] = await Promise.all([
> 286 |       first.locator('td').nth(1).innerText(),
      |                                  ^ TimeoutError: locator.innerText: Timeout 15000ms exceeded.
  287 |       first.locator('td').nth(2).innerText(),
  288 |       first.getByRole('img').getAttribute('alt'),
  289 |     ]);
  290 |     return {
  291 |       name: name.trim(),
  292 |       priceText: priceText.trim(),
  293 |       imageAlt: imageAlt ?? '',
  294 |     };
  295 |   }
  296 | 
  297 |   async readAllRows(): Promise<ProductRowView[]> {
  298 |     const count = await this.productRows.count();
  299 |     const rows: ProductRowView[] = [];
  300 |     for (let i = 0; i < count; i++) {
  301 |       const r = this.productRows.nth(i);
  302 |       const [name, priceText, imageAlt] = await Promise.all([
  303 |         r.locator('td').nth(1).innerText(),
  304 |         r.locator('td').nth(2).innerText(),
  305 |         r.getByRole('img').getAttribute('alt'),
  306 |       ]);
  307 |       rows.push({
  308 |         name: name.trim(),
  309 |         priceText: priceText.trim(),
  310 |         imageAlt: imageAlt ?? '',
  311 |       });
  312 |     }
  313 |     return rows;
  314 |   }
  315 | }
  316 | 
```