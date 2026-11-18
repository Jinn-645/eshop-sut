import { test, expect } from '../fixtures/test-fixtures';
import profileTestCases from '../data/fr04-profile.json';

interface BaselineProfileData {
  name: string;
  phone: string;
  shipping_address: string;
  email: string;
  role: string;
}

interface ProfileTestCase {
  tcId: string;
  hw02Ref: string;
  title: string;
  category: 'positive' | 'negative' | 'edge';
  precondition: {
    authenticated: boolean;
    userEmail: string;
    baselineProfile: BaselineProfileData;
    summary: string;
  };
  input: {
    action: 'submit_profile' | 'verify_email_readonly' | 'visit_unauthenticated';
    name: string;
    phone: string;
    shippingAddress: string;
  };
  expectedUiResult: {
    shouldAccept: boolean;
    expectedDialogText?: string;
    forbiddenDialogText?: string;
    emailDisabled?: boolean;
    expectedEmailValue?: string;
    unauthenticatedPrompt?: string;
    formVisible?: boolean;
    reloadValues?: {
      email: string;
      name: string;
      phone: string;
      shippingAddress: string;
    };
    summary: string;
  };
  expectedApiStatus: number | null;
  expectedPersistence: {
    shouldPersist: boolean;
    unchangedFromBaseline: boolean;
    profile: BaselineProfileData;
  };
}

const typedCases = profileTestCases as ProfileTestCase[];

test.describe('FR-04: Quản lý hồ sơ cá nhân (Data-Driven Web UI)', () => {
  for (const tc of typedCases) {
    test(`${tc.tcId} [${tc.category}] - ${tc.title} (${tc.hw02Ref})`, async ({
      loginPage,
      profilePage,
      dataManager,
      createScopedUser,
    }) => {
      // ============================================================
      // ARRANGE: Thiết lập phiên đăng nhập & dữ liệu hồ sơ baseline
      // ============================================================
      if (!tc.precondition.authenticated || tc.input.action === 'visit_unauthenticated') {
        await loginPage.clearUserSession();

        // ACT: Truy cập trực tiếp /profile khi chưa xác thực
        await profilePage.gotoUnauthenticated();

        // ASSERT: Chặn hiển thị biểu mẫu cập nhật & yêu cầu đăng nhập
        await expect(profilePage.unauthenticatedPrompt).toBeVisible();
        if (tc.expectedUiResult.unauthenticatedPrompt) {
          await expect(profilePage.unauthenticatedPrompt).toContainText(
            tc.expectedUiResult.unauthenticatedPrompt,
          );
        }
        await expect(profilePage.profileForm).toBeHidden();
        await expect(profilePage.updateButton).toHaveCount(0);
        return;
      }

      const baseline = tc.precondition.baselineProfile;
      const scopedUser = await createScopedUser({
        name: baseline.name,
        phone: baseline.phone,
        shipping_address: baseline.shipping_address,
      });

      await loginPage.loginAsUser(scopedUser.email, scopedUser.password);
      await profilePage.gotoAuthenticated();

      // Kiểm tra trường chỉ đọc Email (P04-TC-09)
      if (tc.input.action === 'verify_email_readonly') {
        // ACT: Đọc trạng thái các trường trên trang Hồ sơ
        const currentValues = await profilePage.readFormValues();

        // ASSERT: Ô Email bị khóa (disabled), không cho sửa và khớp tài khoản đang đăng nhập
        await expect(profilePage.emailInput).toBeDisabled();
        await expect(profilePage.emailInput).not.toBeEditable();
        await expect(profilePage.emailInput).toHaveValue(scopedUser.email);
        expect(currentValues.isEmailDisabled).toBe(Boolean(tc.expectedUiResult.emailDisabled));

        const persisted = await dataManager.getUserProfileByApi(scopedUser.token);
        expect(persisted.email).toBe(scopedUser.email);
        expect(persisted.role).toBe(tc.expectedPersistence.profile.role);
        return;
      }

      // ============================================================
      // ACT: Điền biểu mẫu cập nhật hồ sơ & nhấn nút "Cập nhật"
      // ============================================================
      await profilePage.fillProfileForm({
        name: tc.input.name,
        phone: tc.input.phone,
        shippingAddress: tc.input.shippingAddress,
      });
      const outcome = await profilePage.submitAndCaptureOutcome();

      // ============================================================
      // ASSERT: Kiểm chứng phản hồi UI, HTTP status & dữ liệu bền vững
      // ============================================================
      if (tc.expectedUiResult.shouldAccept) {
        expect(outcome.dialogMessage).toBe(tc.expectedUiResult.expectedDialogText);
        expect(outcome.apiStatus).toBe(tc.expectedApiStatus);

        await profilePage.reloadAuthenticated();
        if (tc.expectedUiResult.reloadValues) {
          await expect(profilePage.emailInput).toHaveValue(scopedUser.email);
          await expect(profilePage.nameInput).toHaveValue(tc.expectedUiResult.reloadValues.name);
          await expect(profilePage.phoneInput).toHaveValue(tc.expectedUiResult.reloadValues.phone);
          await expect(profilePage.shippingAddressInput).toHaveValue(
            tc.expectedUiResult.reloadValues.shippingAddress,
          );
        }

        const persisted = await dataManager.getUserProfileByApi(scopedUser.token);
        expect(persisted).toMatchObject({
          name: tc.expectedPersistence.profile.name,
          phone: tc.expectedPersistence.profile.phone,
          shipping_address: tc.expectedPersistence.profile.shipping_address,
          email: scopedUser.email,
          role: tc.expectedPersistence.profile.role,
        });
      } else {
        if (tc.expectedUiResult.forbiddenDialogText) {
          expect(outcome.dialogMessage).not.toBe(tc.expectedUiResult.forbiddenDialogText);
        }

        if (tc.expectedApiStatus === null) {
          expect(outcome.apiStatus).toBeNull();
        } else {
          // Trường hợp UI không chặn thì Backend phải từ chối bằng mã lỗi 4xx (không được trả 200)
          expect(
            outcome.apiStatus === null || outcome.apiStatus === tc.expectedApiStatus,
          ).toBeTruthy();
        }

        await profilePage.reloadAuthenticated();
        await expect(profilePage.nameInput).toHaveValue(baseline.name);
        await expect(profilePage.phoneInput).toHaveValue(baseline.phone);
        await expect(profilePage.shippingAddressInput).toHaveValue(baseline.shipping_address);

        const persisted = await dataManager.getUserProfileByApi(scopedUser.token);
        expect(persisted).toMatchObject({
          name: baseline.name,
          phone: baseline.phone,
          shipping_address: baseline.shipping_address,
          email: scopedUser.email,
          role: baseline.role,
        });
      }
    });
  }
});
