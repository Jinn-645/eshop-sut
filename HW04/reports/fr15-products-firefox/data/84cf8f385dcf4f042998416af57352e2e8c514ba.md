# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr15-products.spec.ts >> FR-15: Quản lý sản phẩm CRUD - Web Admin (Refined Data-Driven) >> HW04-FR15-TC08 [edge] - Từ chối thêm sản phẩm khi tên vượt biên tối đa — 256 ký tự ASCII (P15-TC-15 (UI Adaptation))
- Location: tests\fr15-products.spec.ts:79:5

# Error details

```
Error: [HW04-FR15-TC08] Căn cứ SRS FR-15: Dữ liệu không hợp lệ phải bị từ chối (HTTP 4xx). Thực tế SUT chấp nhận HTTP 200

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: [HW04-FR15-TC08] Sản phẩm không hợp lệ "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" không được phép xuất hiện trong bảng

expect(received).toBeNull()

Received: {"imageAlt": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", "priceText": "100000 ₫"}
```

```
Error: [HW04-FR15-TC08] Dữ liệu vi phạm (AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA) KHÔNG ĐƯỢC PHÉP lưu vào CSDL hoặc hiển thị sau khi F5

expect(received).toBeNull()

Received: {"imageAlt": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", "priceText": "100000 ₫"}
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
        - link "Tải file mẫu (template.csv)" [ref=f1e20] [cursor=pointer]:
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
            - img "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" [ref=f1e83]
          - cell "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" [ref=f1e84]
          - cell "100000 ₫" [ref=f1e85]
          - cell [ref=f1e86]:
            - button "Sửa" [ref=f1e87] [cursor=pointer]
            - button "Xóa" [ref=f1e88] [cursor=pointer]
```

# Test source

```ts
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
  441 |                   persistedInvalidRow,
  442 |                   `[${tc.tcId}] Dữ liệu vi phạm (${tc.input.name}) KHÔNG ĐƯỢC PHÉP lưu vào CSDL hoặc hiển thị sau khi F5`,
  443 |                 )
> 444 |                 .toBeNull();
      |                  ^ Error: [HW04-FR15-TC08] Dữ liệu vi phạm (AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA) KHÔNG ĐƯỢC PHÉP lưu vào CSDL hoặc hiển thị sau khi F5
  445 |             }
  446 |           }
  447 |         });
  448 |       } finally {
  449 |         // ============================================================
  450 |         // 5. EVIDENCE & CLEANUP: Lưu Bằng chứng & Dọn dẹp theo ID do Test tạo
  451 |         // (Lưu screenshot và snapshot thực tế cho ca fail TRƯỚC KHI cleanup)
  452 |         // ============================================================
  453 |         try {
  454 |           const screenshotBuffer = await adminProductsPage.page.screenshot();
  455 |           await testInfo.attach('fr15-admin-screen.png', {
  456 |             body: screenshotBuffer,
  457 |             contentType: 'image/png',
  458 |           });
  459 | 
  460 |           await testInfo.attach('fr15-execution-evidence.json', {
  461 |             body: JSON.stringify(
  462 |               {
  463 |                 tcId: tc.tcId,
  464 |                 browser: browserName,
  465 |                 category: tc.category,
  466 |                 input: tc.input,
  467 |                 actualEnteredNameLength,
  468 |                 immediateOutcome: outcome,
  469 |                 deleteResult,
  470 |                 rowABeforeReload,
  471 |                 rowBBeforeReload,
  472 |                 rowAAfterReload,
  473 |                 rowBAfterReload,
  474 |                 productBFromDbAfterReload,
  475 |                 createdProductIds,
  476 |               },
  477 |               null,
  478 |               2,
  479 |             ),
  480 |             contentType: 'application/json',
  481 |           });
  482 |         } catch {
  483 |           // Bỏ qua lỗi chụp ảnh nếu trang đã đóng
  484 |         }
  485 | 
  486 |         // Cleanup chính xác các sản phẩm do test tạo ra theo ID
  487 |         for (const id of createdProductIds) {
  488 |           try {
  489 |             await dataManager.deleteProductViaApi(id);
  490 |           } catch {
  491 |             // Bỏ qua lỗi xóa nếu bản ghi đã bị xóa
  492 |           }
  493 |         }
  494 |       }
  495 |     });
  496 |   }
  497 | });
  498 | 
```