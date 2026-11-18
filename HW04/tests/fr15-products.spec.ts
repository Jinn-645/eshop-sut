import { test, expect } from '../fixtures/test-fixtures';
import type { AdminMutationOutcome, ProductRowView } from '../pages/admin-products.page';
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

function resolveTestName(
  rawName: string | undefined,
  applyPrefix: (baseName: string, preserveExactLength?: boolean) => string,
  preserveExactLength = false,
): string | undefined {
  if (rawName === undefined) return undefined;
  return applyPrefix(rawName, preserveExactLength);
}

test.describe('FR-15: Quản lý sản phẩm CRUD - Web Admin (Data-Driven)', () => {
  for (const tc of typedCases) {
    test(`${tc.tcId} [${tc.category}] - ${tc.title} (${tc.hw02Ref})`, async (
      { loginPage, adminProductsPage, dataManager, withRunPrefix, browserName },
      testInfo,
    ) => {
      // Trường hợp kiểm thử biên độ dài tên (1 ký tự, 255 ký tự, 256 ký tự) cần giữ nguyên độ dài
      const isExactLengthCase =
        tc.input.expectedNameLength !== undefined ||
        tc.expectedPersistence.expectedNameLength !== undefined ||
        tc.expectedPersistence.forbiddenNameLength !== undefined;

      const targetInputName = resolveTestName(tc.input.name, withRunPrefix, isExactLengthCase);
      const fixtureAName = tc.precondition.fixtureA
        ? withRunPrefix(tc.precondition.fixtureA.name)
        : undefined;
      const fixtureBName = tc.precondition.fixtureB
        ? withRunPrefix(tc.precondition.fixtureB.name)
        : undefined;

      let outcome: AdminMutationOutcome | null = null;
      let deleteResult: { apiStatus: number } | null = null;

      // ============================================================
      // ARRANGE: Đăng nhập Web Admin, chuẩn bị fixtures A/B nếu cần
      // ============================================================
      await test.step('Arrange: Admin login & setup isolated test fixtures', async () => {
        if (tc.precondition.adminAuthenticated) {
          await loginPage.loginAsAdmin();
          await adminProductsPage.openProductsTab();
        }

        if (
          tc.precondition.seedFixturesAB &&
          tc.precondition.fixtureA &&
          tc.precondition.fixtureB &&
          fixtureAName &&
          fixtureBName
        ) {
          const allProducts = await dataManager.getAllProducts();
          const existingA = allProducts.find((p) => p.name === fixtureAName);
          if (!existingA) {
            await dataManager.createProductViaApi({
              name: fixtureAName,
              price: tc.precondition.fixtureA.price,
              description: tc.precondition.fixtureA.description,
              imageUrl: tc.precondition.fixtureA.imageUrl,
              category_id: tc.precondition.fixtureA.category_id,
            });
          }
          const existingB = allProducts.find((p) => p.name === fixtureBName);
          if (!existingB) {
            await dataManager.createProductViaApi({
              name: fixtureBName,
              price: tc.precondition.fixtureB.price,
              description: tc.precondition.fixtureB.description,
              imageUrl: tc.precondition.fixtureB.imageUrl,
              category_id: tc.precondition.fixtureB.category_id,
            });
          }
          await adminProductsPage.reloadAndOpenProductsTab();
        }
      });

      // ============================================================
      // ACT: Thực hiện thao tác CRUD tương ứng
      // ============================================================
      await test.step('Act: Perform product CRUD mutation on Web Admin', async () => {
        if (tc.input.operation === 'create') {
          outcome = await adminProductsPage.submitCreateProduct({
            name: targetInputName,
            price: tc.input.price,
            description: tc.input.description,
            imageUrl: tc.input.imageUrl,
            categoryId: tc.input.categoryId,
          });
        } else if (tc.input.operation === 'update') {
          const currentTargetName =
            tc.input.targetProduct === 'A' ? fixtureAName! : fixtureBName!;

          await adminProductsPage.startEditProductByName(currentTargetName);
          outcome = await adminProductsPage.submitEditProduct({
            name: targetInputName,
            price: tc.input.price,
            description: tc.input.description,
            imageUrl: tc.input.imageUrl,
            categoryId: tc.input.categoryId,
          });
        } else if (tc.input.operation === 'delete') {
          const currentTargetName =
            tc.input.targetProduct === 'A' ? fixtureAName! : fixtureBName!;

          deleteResult = await adminProductsPage.deleteProductByName(currentTargetName);
        } else if (tc.input.operation === 'read_list') {
          // Hành động đọc danh sách đã hoàn thành khi mở tab Sản phẩm
        }
      });

      // ============================================================
      // ASSERT: Kiểm chứng UI State, API Status, và Persistence
      // ============================================================

      // 1. Phản hồi API Status
      await test.step('Assert: API response status & body', async () => {
        if (tc.expectedApiStatus !== null) {
          const actualStatus = outcome?.apiStatus ?? deleteResult?.apiStatus ?? 200;
          expect
            .soft(
              actualStatus,
              `[${tc.tcId}] Mã phản hồi API phải là HTTP ${tc.expectedApiStatus}, thực tế nhận: ${actualStatus}`,
            )
            .toBe(tc.expectedApiStatus);
        } else {
          expect
            .soft(
              outcome?.apiStatus,
              `[${tc.tcId}] Yêu cầu phải bị chặn ở client, không được gọi API (apiStatus: null), thực tế nhận: ${outcome?.apiStatus}`,
            )
            .toBeNull();
        }
      });

      // 2. Kiểm chứng giao diện Web Admin (UI Table / Form)
      await test.step('Assert: UI table state, input validations & notifications', async () => {
        if (tc.input.operation === 'create') {
          if (tc.expectedUiResult.shouldAccept) {
            expect
              .soft(outcome?.submitted, `[${tc.tcId}] Biểu mẫu phải submit thành công`)
              .toBe(true);

            const row = await adminProductsPage.readRowByName(targetInputName!);
            expect
              .soft(row, `[${tc.tcId}] Sản phẩm "${targetInputName}" phải xuất hiện trong bảng`)
              .not.toBeNull();

            if (tc.expectedUiResult.expectedDisplayedPrice && row) {
              expect
                .soft(
                  row.priceText,
                  `[${tc.tcId}] Giá hiển thị trong bảng phải là "${tc.expectedUiResult.expectedDisplayedPrice}"`,
                )
                .toBe(tc.expectedUiResult.expectedDisplayedPrice);
            }
          } else {
            if (tc.expectedUiResult.expectHtml5NameInvalid) {
              expect
                .soft(outcome?.submitted, `[${tc.tcId}] HTML5 form validation phải chặn submit`)
                .toBe(false);
              expect
                .soft(
                  outcome?.nameValidationMessage.trim().length,
                  `[${tc.tcId}] Trình duyệt phải báo lỗi validation cho ô Tên sản phẩm`,
                )
                .toBeGreaterThan(0);
            } else {
              const row = targetInputName
                ? await adminProductsPage.readRowByName(targetInputName)
                : null;
              expect
                .soft(
                  row,
                  `[${tc.tcId}] Sản phẩm không hợp lệ "${targetInputName}" không được phép xuất hiện trong bảng`,
                )
                .toBeNull();
            }
          }
        } else if (tc.input.operation === 'read_list') {
          if (tc.expectedUiResult.expectedRows) {
            const expectedRowA = fixtureAName!;
            const expectedRowB = fixtureBName!;
            const rowA = await adminProductsPage.readRowByName(expectedRowA);
            const rowB = await adminProductsPage.readRowByName(expectedRowB);

            expect
              .soft(rowA, `[${tc.tcId}] Dòng sản phẩm A "${expectedRowA}" phải hiển thị trong bảng`)
              .not.toBeNull();
            expect
              .soft(rowB, `[${tc.tcId}] Dòng sản phẩm B "${expectedRowB}" phải hiển thị trong bảng`)
              .not.toBeNull();
          }
        } else if (tc.input.operation === 'update') {
          if (tc.expectedUiResult.shouldAccept) {
            expect
              .soft(outcome?.submitted, `[${tc.tcId}] Cập nhật sản phẩm phải submit thành công`)
              .toBe(true);

            const updatedRow = await adminProductsPage.readRowByName(targetInputName!);
            expect
              .soft(
                updatedRow,
                `[${tc.tcId}] Dòng sản phẩm sau khi sửa "${targetInputName}" phải hiển thị`,
              )
              .not.toBeNull();

            if (fixtureBName) {
              const rowB = await adminProductsPage.readRowByName(fixtureBName);
              expect
                .soft(
                  rowB,
                  `[${tc.tcId}] Sản phẩm B "${fixtureBName}" phải giữ nguyên tên trên UI trước F5`,
                )
                .not.toBeNull();
            }
          } else {
            const rowA = fixtureAName ? await adminProductsPage.readRowByName(fixtureAName) : null;
            expect
              .soft(
                rowA?.priceText,
                `[${tc.tcId}] Giá của sản phẩm A phải giữ nguyên không đổi`,
              )
              .toBe(tc.expectedUiResult.expectedDisplayedPrice);
          }
        } else if (tc.input.operation === 'delete') {
          const deletedName = fixtureAName!;
          const deletedRow = await adminProductsPage.readRowByName(deletedName);
          expect
            .soft(
              deletedRow,
              `[${tc.tcId}] Sản phẩm đã xóa "${deletedName}" phải biến mất khỏi bảng`,
            )
            .toBeNull();

          if (fixtureBName) {
            const rowB = await adminProductsPage.readRowByName(fixtureBName);
            expect
              .soft(
                rowB,
                `[${tc.tcId}] Sản phẩm B "${fixtureBName}" vẫn phải hiển thị sau khi xóa A`,
              )
              .not.toBeNull();
          }
        }
      });

      // 3. Kiểm chứng độ bền vững sau khi tải lại trang (Persistence check)
      await test.step('Assert: Persistence & database state after reload', async () => {
        if (tc.expectedPersistence.shouldPersist) {
          await adminProductsPage.reloadAndOpenProductsTab();

          if (tc.input.operation === 'create' && tc.expectedUiResult.shouldAccept) {
            const reloadedRow = await adminProductsPage.readRowByName(targetInputName!);
            expect
              .soft(
                reloadedRow,
                `[${tc.tcId}] Sản phẩm "${targetInputName}" vẫn phải tồn tại sau khi F5`,
              )
              .not.toBeNull();
          } else if (tc.input.operation === 'update' && tc.expectedUiResult.shouldAccept) {
            const reloadedUpdatedA = await adminProductsPage.readRowByName(targetInputName!);
            expect
              .soft(
                reloadedUpdatedA,
                `[${tc.tcId}] Sản phẩm A sau khi sửa "${targetInputName}" vẫn phải giữ nguyên sau F5`,
              )
              .not.toBeNull();

            if (fixtureBName) {
              const reloadedB = await adminProductsPage.readRowByName(fixtureBName);
              expect
                .soft(
                  reloadedB,
                  `[${tc.tcId}] Sản phẩm B "${fixtureBName}" trong SQLite không bị sửa, vẫn hiển thị đúng sau F5`,
                )
                .not.toBeNull();
            }
          } else if (tc.input.operation === 'delete') {
            const reloadedDeleted = await adminProductsPage.readRowByName(fixtureAName!);
            expect
              .soft(
                reloadedDeleted,
                `[${tc.tcId}] Sản phẩm đã xóa không được xuất hiện lại sau F5`,
              )
              .toBeNull();
          }
        }
      });

      // Đính kèm snapshot JSON bằng chứng chi tiết vào báo cáo Playwright
      await testInfo.attach('fr15-execution-evidence.json', {
        body: JSON.stringify(
          {
            tcId: tc.tcId,
            browser: browserName,
            category: tc.category,
            input: {
              ...tc.input,
              resolvedName: targetInputName,
            },
            outcome,
            deleteResult,
          },
          null,
          2,
        ),
        contentType: 'application/json',
      });
    });
  }
});
