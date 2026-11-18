import { test, expect } from '../fixtures/test-fixtures';
import type { AdminMutationOutcome, ProductRowView } from '../pages/admin-products.page';
import type { ProductRecord } from '../scripts/prepare-test-data';
import productTestCases from '../data/fr15-products.json';

interface ProductTestCase {
  tcId: string;
  hw02Ref: string;
  title: string;
  category: 'positive' | 'negative' | 'edge';
  precondition: {
    adminAuthenticated: boolean;
    seedFixturesAB: boolean;
    fixtureA?: {
      name: string;
      price: number;
      description: string;
      imageUrl: string;
      category_id: number;
    };
    fixtureB?: {
      name: string;
      price: number;
      description: string;
      imageUrl: string;
      category_id: number;
    };
    summary: string;
  };
  input: {
    operation: 'create' | 'read_list' | 'update' | 'delete';
    targetProduct?: string;
    name?: string;
    expectedNameLength?: number;
    price?: string;
    description?: string;
    imageUrl?: string;
    categoryId?: string;
    categoryName?: string;
  };
  expectedUiResult: {
    shouldAccept?: boolean;
    visibleInTable?: boolean;
    expectedDisplayedName?: string;
    expectedDisplayedPrice?: string;
    expectedRows?: Array<{ name: string; priceText: string }>;
    untouchedProductBName?: string;
    untouchedProductBPrice?: string;
    deletedProductName?: string;
    expectHtml5NameInvalid?: boolean;
    summary?: string;
  };
  expectedApiStatus: number | null;
  expectedPersistence: {
    shouldPersist?: boolean;
    product?: {
      name?: string;
      price?: number;
      description?: string;
      imageUrl?: string;
      category_id?: number;
    };
    expectedNameLength?: number;
    forbiddenNameLength?: number;
    forbiddenProductName?: string;
    productCountUnchanged?: boolean;
    unchangedFixturesAB?: boolean;
    updatedA?: Record<string, unknown>;
    unchangedB?: Record<string, unknown>;
    deletedA?: boolean;
    unchangedA?: Record<string, unknown>;
  };
}

const typedCases = productTestCases as ProductTestCase[];

test.describe('FR-15: Quản lý sản phẩm CRUD - Web Admin (Refined Data-Driven)', () => {
  for (const tc of typedCases) {
    test(`${tc.tcId} [${tc.category}] - ${tc.title} (${tc.hw02Ref})`, async (
      { loginPage, adminProductsPage, dataManager, browserName },
      testInfo,
    ) => {
      const createdProductIds: number[] = [];
      let fixtureAProduct: ProductRecord | null = null;
      let fixtureBProduct: ProductRecord | null = null;
      let initialProductIds = new Set<number>();

      let outcome: AdminMutationOutcome | null = null;
      let deleteResult: { apiStatus: number } | null = null;
      let actualEnteredNameLength: number | null = null;
      let rowABeforeReload: ProductRowView | null = null;
      let rowBBeforeReload: ProductRowView | null = null;
      let rowAAfterReload: ProductRowView | null = null;
      let rowBAfterReload: ProductRowView | null = null;
      let productBFromDbAfterReload: ProductRecord | null = null;

      try {
        // ============================================================
        // 1. ARRANGE: Thiết lập phiên Admin và Chuẩn bị Fixtures
        // ============================================================
        await test.step('Arrange: Setup admin session & isolated fixtures', async () => {
          const initialProducts = await dataManager.getAllProducts();
          initialProductIds = new Set(initialProducts.map((p) => p.id));

          // Đăng nhập Web Admin (Hard assertion để đảm bảo precondition bắt buộc)
          await loginPage.loginAsAdmin();
          await expect(loginPage.adminBrandHeading).toBeVisible();
          await adminProductsPage.openProductsTab();

          // Xử lý Fixture A & B độc lập cho các ca TC03, TC04, TC05, TC14
          if (
            tc.precondition.seedFixturesAB &&
            tc.precondition.fixtureA &&
            tc.precondition.fixtureB
          ) {
            // Dọn dẹp bản ghi cũ trùng tên do lần chạy trước để bảo toàn tính duy nhất
            for (const p of initialProducts) {
              if (
                p.name === tc.precondition.fixtureA.name ||
                p.name === tc.precondition.fixtureB.name ||
                p.name === 'P15 Product A edited'
              ) {
                await dataManager.deleteProductViaApi(p.id);
                initialProductIds.delete(p.id);
              }
            }

            // Tạo mới cặp Fixture A và B qua API
            fixtureAProduct = await dataManager.createProductViaApi(tc.precondition.fixtureA);
            fixtureBProduct = await dataManager.createProductViaApi(tc.precondition.fixtureB);
            createdProductIds.push(fixtureAProduct.id, fixtureBProduct.id);

            await adminProductsPage.reloadAndOpenProductsTab();
          }

          // Đối với các ca biên độ dài (TC06 = 1 ký tự, TC07 = 255 ký tự, TC08 = 256 ký tự)
          // Xóa bản ghi cũ cùng tên nếu có từ lần chạy trước để tránh đụng độ
          if (tc.input.name && tc.input.expectedNameLength !== undefined) {
            for (const p of initialProducts) {
              if (p.name === tc.input.name) {
                await dataManager.deleteProductViaApi(p.id);
                initialProductIds.delete(p.id);
              }
            }
          }
        });

        // ============================================================
        // 2. ACT: Thực hiện thao tác CRUD trên Web Admin
        // ============================================================
        await test.step(`Act: Execute ${tc.input.operation} operation`, async () => {
          if (tc.input.operation === 'create') {
            await adminProductsPage.fillProductForm({
              name: tc.input.name,
              price: tc.input.price,
              description: tc.input.description,
              imageUrl: tc.input.imageUrl,
              categoryId: tc.input.categoryId,
            });

            // Xác minh độ dài thực tế được nhập vào trường Tên sản phẩm
            if (tc.input.expectedNameLength !== undefined) {
              const currentInputVal = await adminProductsPage.nameInput.inputValue();
              actualEnteredNameLength = currentInputVal.length;
              expect
                .soft(
                  actualEnteredNameLength,
                  `[${tc.tcId}] Độ dài chuỗi nhập thực tế vào input Tên sản phẩm phải là ${tc.input.expectedNameLength}`,
                )
                .toBe(tc.input.expectedNameLength);
            }

            outcome = await adminProductsPage.submitCreateProduct({
              name: tc.input.name,
              price: tc.input.price,
              description: tc.input.description,
              imageUrl: tc.input.imageUrl,
              categoryId: tc.input.categoryId,
            });
          } else if (tc.input.operation === 'update') {
            const targetName =
              tc.input.targetProduct === 'A'
                ? tc.precondition.fixtureA!.name
                : tc.precondition.fixtureB!.name;

            await adminProductsPage.startEditProductByName(targetName);
            outcome = await adminProductsPage.submitEditProduct({
              name: tc.input.name,
              price: tc.input.price,
              description: tc.input.description,
              imageUrl: tc.input.imageUrl,
              categoryId: tc.input.categoryId,
            });

            // Ghi nhận trạng thái A và B trên UI ngay sau khi bấm Lưu (trước reload)
            if (tc.tcId === 'HW04-FR15-TC04') {
              rowABeforeReload = await adminProductsPage.readRowByName(tc.input.name!);
              rowBBeforeReload = await adminProductsPage.readRowByName(
                tc.expectedUiResult.untouchedProductBName!,
              );
            }
          } else if (tc.input.operation === 'delete') {
            const targetName =
              tc.input.targetProduct === 'A'
                ? tc.precondition.fixtureA!.name
                : tc.precondition.fixtureB!.name;

            deleteResult = await adminProductsPage.deleteProductByName(targetName);
          } else if (tc.input.operation === 'read_list') {
            // Màn hình đã tải danh sách sản phẩm ở bước Arrange
          }

          // Theo dõi các sản phẩm mới sinh ra trong DB để cleanup chính xác theo ID
          const currentProducts = await dataManager.getAllProducts();
          for (const p of currentProducts) {
            if (!initialProductIds.has(p.id) && !createdProductIds.includes(p.id)) {
              createdProductIds.push(p.id);
            }
          }
        });

        // ============================================================
        // 3. ASSERT: Phản hồi API & Giao diện Bảng trước Reload
        // ============================================================
        await test.step('Assert: API response & Immediate UI table state', async () => {
          // 3.1. Phản hồi API Status cho các thao tác gửi request (create, update, delete)
          if (tc.input.operation !== 'read_list') {
            if (tc.expectedUiResult.shouldAccept === true) {
              const actualStatus = outcome?.apiStatus ?? deleteResult?.apiStatus ?? null;
              expect
                .soft(
                  actualStatus,
                  `[${tc.tcId}] Thao tác hợp lệ phải nhận phản hồi HTTP 200 từ Backend`,
                )
                .toBe(200);
            } else if (tc.expectedUiResult.shouldAccept === false) {
              if (tc.expectedUiResult.expectHtml5NameInvalid) {
                expect
                  .soft(
                    outcome?.submitted,
                    `[${tc.tcId}] HTML5 form constraint validation phải chặn submit ở client`,
                  )
                  .toBe(false);
                expect
                  .soft(
                    outcome?.nameValidationMessage.trim().length,
                    `[${tc.tcId}] Trình duyệt phải hiển thị thông báo validation cho ô Tên sản phẩm bắt buộc`,
                  )
                  .toBeGreaterThan(0);
                expect
                  .soft(
                    outcome?.apiStatus,
                    `[${tc.tcId}] Client đã chặn submit, không được phát sinh HTTP request lên Backend`,
                  )
                  .toBeNull();
              } else {
                // Ghi chú căn cứ đặc tả:
                // - api_specification.md §3.3 không quy định mã lỗi chi tiết cho /api/products.
                // - Tuy nhiên theo quy tắc nghiệp vụ SRS FR-15 (P15-R-01/06/18/19), dữ liệu vi phạm (giá <= 0, tên > 255)
                //   bắt buộc phải bị từ chối (HTTP 4xx / Client validation) chứ không được phép trả về HTTP 200 OK.
                const isRejected = outcome?.apiStatus !== null && outcome?.apiStatus !== undefined && outcome.apiStatus >= 400;
                expect
                  .soft(
                    isRejected,
                    `[${tc.tcId}] Căn cứ SRS FR-15: Dữ liệu không hợp lệ phải bị từ chối (HTTP 4xx). Thực tế SUT chấp nhận HTTP ${outcome?.apiStatus}`,
                  )
                  .toBe(true);
              }
            }
          }

          // 3.2. Hiển thị trên bảng Web Admin
          if (tc.input.operation === 'create') {
            if (tc.expectedUiResult.shouldAccept) {
              expect
                .soft(outcome?.submitted, `[${tc.tcId}] Biểu mẫu phải submit thành công`)
                .toBe(true);

              await adminProductsPage
                .rowByExactName(tc.input.name!)
                .first()
                .waitFor({ state: 'attached', timeout: 5_000 })
                .catch(() => null);

              const row = await adminProductsPage.readRowByName(tc.input.name!);
              expect
                .soft(row, `[${tc.tcId}] Sản phẩm "${tc.input.name}" phải xuất hiện trong bảng`)
                .not.toBeNull();

              if (tc.expectedUiResult.expectedDisplayedPrice) {
                expect
                  .soft(
                    row?.priceText,
                    `[${tc.tcId}] Giá hiển thị trong bảng phải là "${tc.expectedUiResult.expectedDisplayedPrice}"`,
                  )
                  .toBe(tc.expectedUiResult.expectedDisplayedPrice);
              }
            } else {
              const row = await adminProductsPage.readRowByName(tc.input.name!);
              expect
                .soft(
                  row,
                  `[${tc.tcId}] Sản phẩm không hợp lệ "${tc.input.name}" không được phép xuất hiện trong bảng`,
                )
                .toBeNull();
            }
          } else if (tc.input.operation === 'read_list') {
            if (tc.expectedUiResult.expectedRows) {
              for (const expectedRow of tc.expectedUiResult.expectedRows) {
                const row = await adminProductsPage.readRowByName(expectedRow.name);
                expect
                  .soft(
                    row,
                    `[${tc.tcId}] Dòng sản phẩm "${expectedRow.name}" phải hiển thị trong bảng`,
                  )
                  .not.toBeNull();
                expect
                  .soft(
                    row?.priceText,
                    `[${tc.tcId}] Giá của "${expectedRow.name}" phải là "${expectedRow.priceText}"`,
                  )
                  .toBe(expectedRow.priceText);
              }
            }
          } else if (tc.input.operation === 'update') {
            if (tc.tcId === 'HW04-FR15-TC04') {
              expect
                .soft(
                  rowABeforeReload,
                  `[${tc.tcId}] Dòng sản phẩm A sau khi sửa "${tc.input.name}" phải hiển thị trên UI`,
                )
                .not.toBeNull();

              // Requirement 2: Giữ failure nếu UI đổi sai tên B trước reload
              expect
                .soft(
                  rowBBeforeReload,
                  `[${tc.tcId}] UI BUG: Sản phẩm B "${tc.expectedUiResult.untouchedProductBName}" bị đổi sai tên trên giao diện trước khi reload (do App.jsx map ghi đè toàn bộ state)`,
                )
                .not.toBeNull();
            } else if (tc.expectedUiResult.shouldAccept === false) {
              // TC14: Cập nhật giá thành 0 bị từ chối
              const rowA = await adminProductsPage.readRowByName(tc.precondition.fixtureA!.name);
              expect
                .soft(
                  rowA?.priceText,
                  `[${tc.tcId}] Giá sản phẩm A phải giữ nguyên 100000 ₫, không được nhận giá 0 ₫`,
                )
                .toBe(tc.expectedUiResult.expectedDisplayedPrice);
            }
          } else if (tc.input.operation === 'delete') {
            const deletedRow = await adminProductsPage.readRowByName(
              tc.expectedUiResult.deletedProductName!,
            );
            expect
              .soft(
                deletedRow,
                `[${tc.tcId}] Sản phẩm đã xóa "${tc.expectedUiResult.deletedProductName}" phải biến mất ngay khỏi bảng`,
              )
              .toBeNull();

            const rowB = await adminProductsPage.readRowByName(
              tc.expectedUiResult.untouchedProductBName!,
            );
            expect
              .soft(
                rowB,
                `[${tc.tcId}] Sản phẩm đối chứng B "${tc.expectedUiResult.untouchedProductBName}" vẫn phải hiển thị sau khi xóa A`,
              )
              .not.toBeNull();
          }
        });

        // ============================================================
        // 4. ASSERT: Độ Bền Vững Sau Reload & Xác Minh CSDL SQLite
        // ============================================================
        await test.step('Assert: Persistence after reload & Database verification', async () => {
          await adminProductsPage.reloadAndOpenProductsTab();

          if (tc.expectedUiResult.shouldAccept === true) {
            if (tc.input.operation === 'create') {
              await adminProductsPage
                .rowByExactName(tc.input.name!)
                .first()
                .waitFor({ state: 'attached', timeout: 5_000 })
                .catch(() => null);

              const reloadedRow = await adminProductsPage.readRowByName(tc.input.name!);
              expect
                .soft(
                  reloadedRow,
                  `[${tc.tcId}] Sản phẩm "${tc.input.name}" vẫn phải tồn tại sau khi F5`,
                )
                .not.toBeNull();
            } else if (tc.tcId === 'HW04-FR15-TC04') {
              rowAAfterReload = await adminProductsPage.readRowByName(tc.input.name!);
              expect
                .soft(
                  rowAAfterReload,
                  `[${tc.tcId}] Sản phẩm A sau khi sửa "${tc.input.name}" vẫn giữ nguyên sau F5`,
                )
                .not.toBeNull();

              rowBAfterReload = await adminProductsPage.readRowByName(
                tc.expectedUiResult.untouchedProductBName!,
              );
              expect
                .soft(
                  rowBAfterReload,
                  `[${tc.tcId}] Sau khi F5, sản phẩm B phục hồi đúng tên "${tc.expectedUiResult.untouchedProductBName}" từ CSDL`,
                )
                .not.toBeNull();

              // Requirement 2: Đọc bản ghi B theo ID từ API để xác minh CSDL không bị hỏng
              if (fixtureBProduct) {
                productBFromDbAfterReload = await dataManager.getProductById(fixtureBProduct.id);
                expect
                  .soft(
                    productBFromDbAfterReload?.name,
                    `[${tc.tcId}] Dữ liệu của sản phẩm B trong CSDL SQLite phải giữ nguyên`,
                  )
                  .toBe(tc.precondition.fixtureB!.name);
              }
            } else if (tc.input.operation === 'delete') {
              const reloadedDeleted = await adminProductsPage.readRowByName(
                tc.expectedUiResult.deletedProductName!,
              );
              expect
                .soft(
                  reloadedDeleted,
                  `[${tc.tcId}] Sản phẩm đã xóa không được xuất hiện lại sau khi F5`,
                )
                .toBeNull();
            }
          } else {
            // Requirement 1: Với các ca invalid, kiểm tra dữ liệu bị từ chối và KHÔNG ĐƯỢC LƯU sau reload
            if (tc.input.name) {
              const persistedInvalidRow = await adminProductsPage.readRowByName(tc.input.name);
              expect
                .soft(
                  persistedInvalidRow,
                  `[${tc.tcId}] Dữ liệu vi phạm (${tc.input.name}) KHÔNG ĐƯỢC PHÉP lưu vào CSDL hoặc hiển thị sau khi F5`,
                )
                .toBeNull();
            }
          }
        });
      } finally {
        // ============================================================
        // 5. EVIDENCE & CLEANUP: Lưu Bằng chứng & Dọn dẹp theo ID do Test tạo
        // (Lưu screenshot và snapshot thực tế cho ca fail TRƯỚC KHI cleanup)
        // ============================================================
        try {
          const screenshotBuffer = await adminProductsPage.page.screenshot();
          await testInfo.attach('fr15-admin-screen.png', {
            body: screenshotBuffer,
            contentType: 'image/png',
          });

          await testInfo.attach('fr15-execution-evidence.json', {
            body: JSON.stringify(
              {
                tcId: tc.tcId,
                browser: browserName,
                category: tc.category,
                input: tc.input,
                actualEnteredNameLength,
                immediateOutcome: outcome,
                deleteResult,
                rowABeforeReload,
                rowBBeforeReload,
                rowAAfterReload,
                rowBAfterReload,
                productBFromDbAfterReload,
                createdProductIds,
              },
              null,
              2,
            ),
            contentType: 'application/json',
          });
        } catch {
          // Bỏ qua lỗi chụp ảnh nếu trang đã đóng
        }

        // Cleanup chính xác các sản phẩm do test tạo ra theo ID
        for (const id of createdProductIds) {
          try {
            await dataManager.deleteProductViaApi(id);
          } catch {
            // Bỏ qua lỗi xóa nếu bản ghi đã bị xóa
          }
        }
      }
    });
  }
});
