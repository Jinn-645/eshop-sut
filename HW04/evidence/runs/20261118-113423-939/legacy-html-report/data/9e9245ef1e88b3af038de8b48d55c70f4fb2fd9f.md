# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr15-products.spec.ts >> FR-15: Quản lý sản phẩm CRUD - Web Admin (Refined Data-Driven) >> HW04-FR15-TC04 [positive] - Sửa tên sản phẩm A trên Web Admin — đảm bảo cô lập không làm thay đổi sản phẩm B (P15-TC-05)
- Location: tests\fr15-products.spec.ts:79:5

# Error details

```
Error: [HW04-FR15-TC04] Dòng sản phẩm A sau khi sửa "P15 Product A edited" phải hiển thị trên UI

expect(received).not.toBeNull()

Received: null
```

```
Error: [HW04-FR15-TC04] UI BUG: Sản phẩm B "P15 Product B" bị đổi sai tên trên giao diện trước khi reload (do App.jsx map ghi đè toàn bộ state)

expect(received).not.toBeNull()

Received: null
```

# Page snapshot

```yaml
- generic [ref=f2e3]:
  - generic [ref=f2e4]:
    - heading "EShop Admin" [level=1] [ref=f2e5]
    - list [ref=f2e6]:
      - listitem [ref=f2e7] [cursor=pointer]: Dashboard
      - listitem [ref=f2e8] [cursor=pointer]: Danh mục
      - listitem [ref=f2e9] [cursor=pointer]: Sản phẩm
      - listitem [ref=f2e10] [cursor=pointer]: Mã Giảm Giá
      - listitem [ref=f2e11] [cursor=pointer]: Đơn hàng
      - listitem [ref=f2e12] [cursor=pointer]: Người dùng
      - listitem [ref=f2e13] [cursor=pointer]: Đăng xuất
  - generic [ref=f2e15]:
    - heading "Quản lý Sản phẩm" [level=2] [ref=f2e16]
    - generic [ref=f2e17]:
      - generic [ref=f2e18]:
        - heading "📂 Import sản phẩm từ CSV" [level=3] [ref=f2e19]
        - link "Tải file mẫu (template.csv)" [ref=f2e20]:
          - /url: data:text/csv;charset=utf-8,…
      - generic [ref=f2e21]:
        - button "Choose File" [ref=f2e22]
        - button "Import 0 sản phẩm" [disabled] [ref=f2e23]
    - generic [ref=f2e24]:
      - heading "Thêm sản phẩm mới" [level=3] [ref=f2e25]
      - generic [ref=f2e26]:
        - textbox "Tên sản phẩm" [ref=f2e27]
        - spinbutton "Giá tiền" [ref=f2e28]
        - textbox "URL Ảnh" [ref=f2e29]
        - textbox "Mô tả" [ref=f2e30]
        - combobox [ref=f2e31]:
          - option "Điện thoại" [selected]
          - option "Laptop"
          - option "Phụ kiện"
      - button "Lưu sản phẩm" [ref=f2e32] [cursor=pointer]
    - table [ref=f2e33]:
      - rowgroup [ref=f2e34]:
        - row [ref=f2e35]:
          - columnheader "Ảnh" [ref=f2e36]
          - columnheader "Tên SP" [ref=f2e37]
          - columnheader "Giá" [ref=f2e38]
          - columnheader "Hành động" [ref=f2e39]
      - rowgroup [ref=f2e40]:
        - row [ref=f2e41]:
          - cell [ref=f2e42]:
            - img "iPhone 15 Pro Max" [ref=f2e43]
          - cell "iPhone 15 Pro Max" [ref=f2e44]
          - cell "30000000 ₫" [ref=f2e45]
          - cell [ref=f2e46]:
            - button "Sửa" [ref=f2e47] [cursor=pointer]
            - button "Xóa" [ref=f2e48] [cursor=pointer]
        - row [ref=f2e49]:
          - cell [ref=f2e50]:
            - img "Samsung Galaxy S24 Ultra" [ref=f2e51]
          - cell "Samsung Galaxy S24 Ultra" [ref=f2e52]
          - cell "28000000 ₫" [ref=f2e53]
          - cell [ref=f2e54]:
            - button "Sửa" [ref=f2e55] [cursor=pointer]
            - button "Xóa" [ref=f2e56] [cursor=pointer]
        - row [ref=f2e57]:
          - cell [ref=f2e58]:
            - img "MacBook Pro M3" [ref=f2e59]
          - cell "MacBook Pro M3" [ref=f2e60]
          - cell "45000000 ₫" [ref=f2e61]
          - cell [ref=f2e62]:
            - button "Sửa" [ref=f2e63] [cursor=pointer]
            - button "Xóa" [ref=f2e64] [cursor=pointer]
        - row [ref=f2e65]:
          - cell [ref=f2e66]:
            - img "Tai nghe AirPods Pro 2" [ref=f2e67]
          - cell "Tai nghe AirPods Pro 2" [ref=f2e68]
          - cell "6000000 ₫" [ref=f2e69]
          - cell [ref=f2e70]:
            - button "Sửa" [ref=f2e71] [cursor=pointer]
            - button "Xóa" [ref=f2e72] [cursor=pointer]
        - row [ref=f2e73]:
          - cell [ref=f2e74]:
            - img "Bàn phím cơ Keychron Q1" [ref=f2e75]
          - cell "Bàn phím cơ Keychron Q1" [ref=f2e76]
          - cell "4000000 ₫" [ref=f2e77]
          - cell [ref=f2e78]:
            - button "Sửa" [ref=f2e79] [cursor=pointer]
            - button "Xóa" [ref=f2e80] [cursor=pointer]
        - row [ref=f2e81]:
          - cell [ref=f2e82]:
            - img "P15 Product A edited" [ref=f2e83]
          - cell "P15 Product A edited" [ref=f2e84]
          - cell "100000 ₫" [ref=f2e85]
          - cell [ref=f2e86]:
            - button "Sửa" [ref=f2e87] [cursor=pointer]
            - button "Xóa" [ref=f2e88] [cursor=pointer]
        - row [ref=f2e89]:
          - cell [ref=f2e90]:
            - img "P15 Product B" [ref=f2e91]
          - cell "P15 Product B" [ref=f2e92]
          - cell "200000 ₫" [ref=f2e93]
          - cell [ref=f2e94]:
            - button "Sửa" [ref=f2e95] [cursor=pointer]
            - button "Xóa" [ref=f2e96] [cursor=pointer]
```

# Test source

```ts
  240 |                     outcome?.submitted,
  241 |                     `[${tc.tcId}] HTML5 form constraint validation phải chặn submit ở client`,
  242 |                   )
  243 |                   .toBe(false);
  244 |                 expect
  245 |                   .soft(
  246 |                     outcome?.nameValidationMessage.trim().length,
  247 |                     `[${tc.tcId}] Trình duyệt phải hiển thị thông báo validation cho ô Tên sản phẩm bắt buộc`,
  248 |                   )
  249 |                   .toBeGreaterThan(0);
  250 |                 expect
  251 |                   .soft(
  252 |                     outcome?.apiStatus,
  253 |                     `[${tc.tcId}] Client đã chặn submit, không được phát sinh HTTP request lên Backend`,
  254 |                   )
  255 |                   .toBeNull();
  256 |               } else {
  257 |                 // Ghi chú căn cứ đặc tả:
  258 |                 // - api_specification.md §3.3 không quy định mã lỗi chi tiết cho /api/products.
  259 |                 // - Tuy nhiên theo quy tắc nghiệp vụ SRS FR-15 (P15-R-01/06/18/19), dữ liệu vi phạm (giá <= 0, tên > 255)
  260 |                 //   bắt buộc phải bị từ chối (HTTP 4xx / Client validation) chứ không được phép trả về HTTP 200 OK.
  261 |                 const isRejected = outcome?.apiStatus !== null && outcome?.apiStatus !== undefined && outcome.apiStatus >= 400;
  262 |                 expect
  263 |                   .soft(
  264 |                     isRejected,
  265 |                     `[${tc.tcId}] Căn cứ SRS FR-15: Dữ liệu không hợp lệ phải bị từ chối (HTTP 4xx). Thực tế SUT chấp nhận HTTP ${outcome?.apiStatus}`,
  266 |                   )
  267 |                   .toBe(true);
  268 |               }
  269 |             }
  270 |           }
  271 | 
  272 |           // 3.2. Hiển thị trên bảng Web Admin
  273 |           if (tc.input.operation === 'create') {
  274 |             if (tc.expectedUiResult.shouldAccept) {
  275 |               expect
  276 |                 .soft(outcome?.submitted, `[${tc.tcId}] Biểu mẫu phải submit thành công`)
  277 |                 .toBe(true);
  278 | 
  279 |               await adminProductsPage
  280 |                 .rowByExactName(tc.input.name!)
  281 |                 .first()
  282 |                 .waitFor({ state: 'attached', timeout: 5_000 })
  283 |                 .catch(() => null);
  284 | 
  285 |               const row = await adminProductsPage.readRowByName(tc.input.name!);
  286 |               expect
  287 |                 .soft(row, `[${tc.tcId}] Sản phẩm "${tc.input.name}" phải xuất hiện trong bảng`)
  288 |                 .not.toBeNull();
  289 | 
  290 |               if (tc.expectedUiResult.expectedDisplayedPrice) {
  291 |                 expect
  292 |                   .soft(
  293 |                     row?.priceText,
  294 |                     `[${tc.tcId}] Giá hiển thị trong bảng phải là "${tc.expectedUiResult.expectedDisplayedPrice}"`,
  295 |                   )
  296 |                   .toBe(tc.expectedUiResult.expectedDisplayedPrice);
  297 |               }
  298 |             } else {
  299 |               const row = await adminProductsPage.readRowByName(tc.input.name!);
  300 |               expect
  301 |                 .soft(
  302 |                   row,
  303 |                   `[${tc.tcId}] Sản phẩm không hợp lệ "${tc.input.name}" không được phép xuất hiện trong bảng`,
  304 |                 )
  305 |                 .toBeNull();
  306 |             }
  307 |           } else if (tc.input.operation === 'read_list') {
  308 |             if (tc.expectedUiResult.expectedRows) {
  309 |               for (const expectedRow of tc.expectedUiResult.expectedRows) {
  310 |                 const row = await adminProductsPage.readRowByName(expectedRow.name);
  311 |                 expect
  312 |                   .soft(
  313 |                     row,
  314 |                     `[${tc.tcId}] Dòng sản phẩm "${expectedRow.name}" phải hiển thị trong bảng`,
  315 |                   )
  316 |                   .not.toBeNull();
  317 |                 expect
  318 |                   .soft(
  319 |                     row?.priceText,
  320 |                     `[${tc.tcId}] Giá của "${expectedRow.name}" phải là "${expectedRow.priceText}"`,
  321 |                   )
  322 |                   .toBe(expectedRow.priceText);
  323 |               }
  324 |             }
  325 |           } else if (tc.input.operation === 'update') {
  326 |             if (tc.tcId === 'HW04-FR15-TC04') {
  327 |               expect
  328 |                 .soft(
  329 |                   rowABeforeReload,
  330 |                   `[${tc.tcId}] Dòng sản phẩm A sau khi sửa "${tc.input.name}" phải hiển thị trên UI`,
  331 |                 )
  332 |                 .not.toBeNull();
  333 | 
  334 |               // Requirement 2: Giữ failure nếu UI đổi sai tên B trước reload
  335 |               expect
  336 |                 .soft(
  337 |                   rowBBeforeReload,
  338 |                   `[${tc.tcId}] UI BUG: Sản phẩm B "${tc.expectedUiResult.untouchedProductBName}" bị đổi sai tên trên giao diện trước khi reload (do App.jsx map ghi đè toàn bộ state)`,
  339 |                 )
> 340 |                 .not.toBeNull();
      |                      ^ Error: [HW04-FR15-TC04] UI BUG: Sản phẩm B "P15 Product B" bị đổi sai tên trên giao diện trước khi reload (do App.jsx map ghi đè toàn bộ state)
  341 |             } else if (tc.expectedUiResult.shouldAccept === false) {
  342 |               // TC14: Cập nhật giá thành 0 bị từ chối
  343 |               const rowA = await adminProductsPage.readRowByName(tc.precondition.fixtureA!.name);
  344 |               expect
  345 |                 .soft(
  346 |                   rowA?.priceText,
  347 |                   `[${tc.tcId}] Giá sản phẩm A phải giữ nguyên 100000 ₫, không được nhận giá 0 ₫`,
  348 |                 )
  349 |                 .toBe(tc.expectedUiResult.expectedDisplayedPrice);
  350 |             }
  351 |           } else if (tc.input.operation === 'delete') {
  352 |             const deletedRow = await adminProductsPage.readRowByName(
  353 |               tc.expectedUiResult.deletedProductName!,
  354 |             );
  355 |             expect
  356 |               .soft(
  357 |                 deletedRow,
  358 |                 `[${tc.tcId}] Sản phẩm đã xóa "${tc.expectedUiResult.deletedProductName}" phải biến mất ngay khỏi bảng`,
  359 |               )
  360 |               .toBeNull();
  361 | 
  362 |             const rowB = await adminProductsPage.readRowByName(
  363 |               tc.expectedUiResult.untouchedProductBName!,
  364 |             );
  365 |             expect
  366 |               .soft(
  367 |                 rowB,
  368 |                 `[${tc.tcId}] Sản phẩm đối chứng B "${tc.expectedUiResult.untouchedProductBName}" vẫn phải hiển thị sau khi xóa A`,
  369 |               )
  370 |               .not.toBeNull();
  371 |           }
  372 |         });
  373 | 
  374 |         // ============================================================
  375 |         // 4. ASSERT: Độ Bền Vững Sau Reload & Xác Minh CSDL SQLite
  376 |         // ============================================================
  377 |         await test.step('Assert: Persistence after reload & Database verification', async () => {
  378 |           await adminProductsPage.reloadAndOpenProductsTab();
  379 | 
  380 |           if (tc.expectedUiResult.shouldAccept === true) {
  381 |             if (tc.input.operation === 'create') {
  382 |               await adminProductsPage
  383 |                 .rowByExactName(tc.input.name!)
  384 |                 .first()
  385 |                 .waitFor({ state: 'attached', timeout: 5_000 })
  386 |                 .catch(() => null);
  387 | 
  388 |               const reloadedRow = await adminProductsPage.readRowByName(tc.input.name!);
  389 |               expect
  390 |                 .soft(
  391 |                   reloadedRow,
  392 |                   `[${tc.tcId}] Sản phẩm "${tc.input.name}" vẫn phải tồn tại sau khi F5`,
  393 |                 )
  394 |                 .not.toBeNull();
  395 |             } else if (tc.tcId === 'HW04-FR15-TC04') {
  396 |               rowAAfterReload = await adminProductsPage.readRowByName(tc.input.name!);
  397 |               expect
  398 |                 .soft(
  399 |                   rowAAfterReload,
  400 |                   `[${tc.tcId}] Sản phẩm A sau khi sửa "${tc.input.name}" vẫn giữ nguyên sau F5`,
  401 |                 )
  402 |                 .not.toBeNull();
  403 | 
  404 |               rowBAfterReload = await adminProductsPage.readRowByName(
  405 |                 tc.expectedUiResult.untouchedProductBName!,
  406 |               );
  407 |               expect
  408 |                 .soft(
  409 |                   rowBAfterReload,
  410 |                   `[${tc.tcId}] Sau khi F5, sản phẩm B phục hồi đúng tên "${tc.expectedUiResult.untouchedProductBName}" từ CSDL`,
  411 |                 )
  412 |                 .not.toBeNull();
  413 | 
  414 |               // Requirement 2: Đọc bản ghi B theo ID từ API để xác minh CSDL không bị hỏng
  415 |               if (fixtureBProduct) {
  416 |                 productBFromDbAfterReload = await dataManager.getProductById(fixtureBProduct.id);
  417 |                 expect
  418 |                   .soft(
  419 |                     productBFromDbAfterReload?.name,
  420 |                     `[${tc.tcId}] Dữ liệu của sản phẩm B trong CSDL SQLite phải giữ nguyên`,
  421 |                   )
  422 |                   .toBe(tc.precondition.fixtureB!.name);
  423 |               }
  424 |             } else if (tc.input.operation === 'delete') {
  425 |               const reloadedDeleted = await adminProductsPage.readRowByName(
  426 |                 tc.expectedUiResult.deletedProductName!,
  427 |               );
  428 |               expect
  429 |                 .soft(
  430 |                   reloadedDeleted,
  431 |                   `[${tc.tcId}] Sản phẩm đã xóa không được xuất hiện lại sau khi F5`,
  432 |                 )
  433 |                 .toBeNull();
  434 |             }
  435 |           } else {
  436 |             // Requirement 1: Với các ca invalid, kiểm tra dữ liệu bị từ chối và KHÔNG ĐƯỢC LƯU sau reload
  437 |             if (tc.input.name) {
  438 |               const persistedInvalidRow = await adminProductsPage.readRowByName(tc.input.name);
  439 |               expect
  440 |                 .soft(
```