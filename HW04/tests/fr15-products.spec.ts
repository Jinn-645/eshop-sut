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

test.describe('FR-15: Quản lý sản phẩm CRUD - Web Admin (Data-Driven)', () => {
  for (const tc of typedCases) {
    test(`${tc.tcId} [${tc.category}] - ${tc.title} (${tc.hw02Ref})`, async (
      { loginPage, adminProductsPage, dataManager },
      testInfo,
    ) => {
      // ============================================================
      // ARRANGE: Đăng nhập Web Admin, chuẩn bị fixtures A/B nếu cần
      // ============================================================
      if (tc.precondition.adminAuthenticated) {
        await loginPage.loginAsAdmin();
        await adminProductsPage.openProductsTab();
      }

      if (
        tc.precondition.seedFixturesAB &&
        tc.precondition.fixtureA &&
        tc.precondition.fixtureB
      ) {
        const allProducts = await dataManager.getAllProducts();
        const existingA = allProducts.find((p) => p.name === tc.precondition.fixtureA!.name);
        if (!existingA) {
          await dataManager.createProductViaApi(tc.precondition.fixtureA);
        }
        const existingB = allProducts.find((p) => p.name === tc.precondition.fixtureB!.name);
        if (!existingB) {
          await dataManager.createProductViaApi(tc.precondition.fixtureB);
        }
        await adminProductsPage.reloadAndOpenProductsTab();
      }

      // ============================================================
      // ACT: Thực hiện thao tác CRUD tương ứng
      // ============================================================
      let outcome: AdminMutationOutcome | null = null;
      let deleteResult: { apiStatus: number } | null = null;

      if (tc.input.operation === 'create') {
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
      } else if (tc.input.operation === 'delete') {
        const targetName =
          tc.input.targetProduct === 'A'
            ? tc.precondition.fixtureA!.name
            : tc.precondition.fixtureB!.name;

        deleteResult = await adminProductsPage.deleteProductByName(targetName);
      } else if (tc.input.operation === 'read_list') {
        // Hành động đọc danh sách đã hoàn thành khi mở tab Sản phẩm
      }

      // ============================================================
      // ASSERT: Kiểm chứng UI State, API Status, và Persistence
      // ============================================================

      // 1. Phản hồi API Status
      if (tc.expectedApiStatus !== null) {
        const actualStatus = outcome?.apiStatus ?? deleteResult?.apiStatus ?? 200;
        expect(
          actualStatus,
          `[${tc.tcId}] Mã phản hồi API phải là HTTP ${tc.expectedApiStatus}`,
        ).toBe(tc.expectedApiStatus);
      } else {
        expect(
          outcome?.apiStatus,
          `[${tc.tcId}] Yêu cầu phải bị chặn ở client, không được gọi API (apiStatus: null)`,
        ).toBeNull();
      }

      // 2. Kiểm chứng giao diện Web Admin (UI Table / Form)
      if (tc.input.operation === 'create') {
        if (tc.expectedUiResult.shouldAccept) {
          expect(outcome?.submitted, `[${tc.tcId}] Biểu mẫu phải submit thành công`).toBe(true);

          const row = await adminProductsPage.readRowByName(tc.input.name!);
          expect(row, `[${tc.tcId}] Sản phẩm "${tc.input.name}" phải xuất hiện trong bảng`).not.toBeNull();

          if (tc.expectedUiResult.expectedDisplayedPrice) {
            expect(
              row?.priceText,
              `[${tc.tcId}] Giá hiển thị trong bảng phải là "${tc.expectedUiResult.expectedDisplayedPrice}"`,
            ).toBe(tc.expectedUiResult.expectedDisplayedPrice);
          }
        } else {
          if (tc.expectedUiResult.expectHtml5NameInvalid) {
            expect(outcome?.submitted, `[${tc.tcId}] HTML5 form validation phải chặn submit`).toBe(false);
            expect(
              outcome?.nameValidationMessage.trim().length,
              `[${tc.tcId}] Trình duyệt phải báo lỗi validation cho ô Tên sản phẩm`,
            ).toBeGreaterThan(0);
          } else {
            const row = await adminProductsPage.readRowByName(tc.input.name!);
            expect(
              row,
              `[${tc.tcId}] Sản phẩm không hợp lệ "${tc.input.name}" không được phép xuất hiện trong bảng`,
            ).toBeNull();
          }
        }
      } else if (tc.input.operation === 'read_list') {
        if (tc.expectedUiResult.expectedRows) {
          for (const expectedRow of tc.expectedUiResult.expectedRows) {
            const row = await adminProductsPage.readRowByName(expectedRow.name);
            expect(
              row,
              `[${tc.tcId}] Dòng sản phẩm "${expectedRow.name}" phải hiển thị trong bảng`,
            ).not.toBeNull();
            expect(
              row?.priceText,
              `[${tc.tcId}] Giá của "${expectedRow.name}" phải là "${expectedRow.priceText}"`,
            ).toBe(expectedRow.priceText);
          }
        }
      } else if (tc.input.operation === 'update') {
        if (tc.expectedUiResult.shouldAccept) {
          expect(outcome?.submitted, `[${tc.tcId}] Cập nhật sản phẩm phải submit thành công`).toBe(true);

          const updatedRow = await adminProductsPage.readRowByName(tc.input.name!);
          expect(
            updatedRow,
            `[${tc.tcId}] Dòng sản phẩm sau khi sửa "${tc.input.name}" phải hiển thị`,
          ).not.toBeNull();

          if (tc.expectedUiResult.untouchedProductBName) {
            const rowB = await adminProductsPage.readRowByName(
              tc.expectedUiResult.untouchedProductBName,
            );
            expect(
              rowB,
              `[${tc.tcId}] Sản phẩm B "${tc.expectedUiResult.untouchedProductBName}" phải giữ nguyên tên, không bị ảnh hưởng`,
            ).not.toBeNull();
          }
        } else {
          const rowA = await adminProductsPage.readRowByName(tc.precondition.fixtureA!.name);
          expect(
            rowA?.priceText,
            `[${tc.tcId}] Giá của sản phẩm A phải giữ nguyên không đổi`,
          ).toBe(tc.expectedUiResult.expectedDisplayedPrice);
        }
      } else if (tc.input.operation === 'delete') {
        const deletedRow = await adminProductsPage.readRowByName(
          tc.expectedUiResult.deletedProductName!,
        );
        expect(
          deletedRow,
          `[${tc.tcId}] Sản phẩm đã xóa "${tc.expectedUiResult.deletedProductName}" phải biến mất khỏi bảng`,
        ).toBeNull();

        if (tc.expectedUiResult.untouchedProductBName) {
          const rowB = await adminProductsPage.readRowByName(
            tc.expectedUiResult.untouchedProductBName,
          );
          expect(
            rowB,
            `[${tc.tcId}] Sản phẩm B "${tc.expectedUiResult.untouchedProductBName}" vẫn phải hiển thị sau khi xóa A`,
          ).not.toBeNull();
        }
      }

      // 3. Kiểm chứng độ bền vững sau khi tải lại trang (Persistence check)
      if (tc.expectedPersistence.shouldPersist) {
        await adminProductsPage.reloadAndOpenProductsTab();

        if (tc.input.operation === 'create' && tc.expectedUiResult.shouldAccept) {
          const reloadedRow = await adminProductsPage.readRowByName(tc.input.name!);
          expect(
            reloadedRow,
            `[${tc.tcId}] Sản phẩm "${tc.input.name}" vẫn phải tồn tại sau khi F5`,
          ).not.toBeNull();
        } else if (tc.input.operation === 'update' && tc.expectedUiResult.shouldAccept) {
          const reloadedUpdatedA = await adminProductsPage.readRowByName(tc.input.name!);
          expect(
            reloadedUpdatedA,
            `[${tc.tcId}] Sản phẩm A sau khi sửa "${tc.input.name}" vẫn phải giữ nguyên sau F5`,
          ).not.toBeNull();

          if (tc.expectedUiResult.untouchedProductBName) {
            const reloadedB = await adminProductsPage.readRowByName(
              tc.expectedUiResult.untouchedProductBName,
            );
            expect(
              reloadedB,
              `[${tc.tcId}] Sản phẩm B vẫn giữ nguyên tên sau F5`,
            ).not.toBeNull();
          }
        } else if (tc.input.operation === 'delete') {
          const reloadedDeleted = await adminProductsPage.readRowByName(
            tc.expectedUiResult.deletedProductName!,
          );
          expect(
            reloadedDeleted,
            `[${tc.tcId}] Sản phẩm đã xóa không được xuất hiện lại sau F5`,
          ).toBeNull();
        }
      }

      // Đính kèm snapshot JSON bằng chứng chi tiết vào báo cáo Playwright
      await testInfo.attach('fr15-execution-evidence.json', {
        body: JSON.stringify(
          {
            tcId: tc.tcId,
            category: tc.category,
            input: tc.input,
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
