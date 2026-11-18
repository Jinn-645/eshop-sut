import { test, expect } from '../fixtures/test-fixtures';
import profileTestCases from '../data/fr04-profile.json';

type BaselineProfileData = {
  name: string;
  phone: string;
  shipping_address: string;
  email: string;
  role: string;
};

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
    expectedDialogPattern?: string;
    expectNameValueMissing?: boolean;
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

const EMAIL_TOKEN = '{{SCOPED_USER_EMAIL}}';

function resolveEmailToken(rawValue: string | undefined, scopedEmail: string): string {
  if (!rawValue) return '';
  return rawValue.replaceAll(EMAIL_TOKEN, scopedEmail);
}

function resolveProfileObject(
  profile: BaselineProfileData,
  scopedEmail: string,
): BaselineProfileData {
  return {
    ...profile,
    email: resolveEmailToken(profile.email, scopedEmail),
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

      const rawBaseline = tc.precondition.baselineProfile;
      const scopedUser = await createScopedUser({
        name: rawBaseline.name,
        phone: rawBaseline.phone,
        shipping_address: rawBaseline.shipping_address,
      });
      const expectedBaseline = resolveProfileObject(rawBaseline, scopedUser.email);
      const expectedPersistedProfile = resolveProfileObject(
        tc.expectedPersistence.profile,
        scopedUser.email,
      );

      await loginPage.loginAsUser(scopedUser.email, scopedUser.password);
      await profilePage.gotoAuthenticated();

      // Kiểm tra trường chỉ đọc Email (P04-TC-09)
      if (tc.input.action === 'verify_email_readonly') {
        const expectedEmail = resolveEmailToken(
          tc.expectedUiResult.expectedEmailValue,
          scopedUser.email,
        );
        const currentValues = await profilePage.readFormValues();

        await expect(profilePage.emailInput).toBeDisabled();
        await expect(profilePage.emailInput).not.toBeEditable();
        await expect(profilePage.emailInput).toHaveValue(expectedEmail);
        expect(currentValues.isEmailDisabled).toBe(Boolean(tc.expectedUiResult.emailDisabled));

        const persisted = await dataManager.getUserProfileByApi(scopedUser.token);
        expect(persisted).toMatchObject(expectedPersistedProfile);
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
      // ASSERT: Kiểm chứng phản hồi UI, HTML5 validity, API & DB
      // ============================================================
      if (tc.expectedUiResult.shouldAccept) {
        expect(outcome.dialogMessage).toBe(tc.expectedUiResult.expectedDialogText);
        expect(outcome.apiStatus).toBe(tc.expectedApiStatus);

        await profilePage.reloadAuthenticated();
        if (tc.expectedUiResult.reloadValues) {
          const expectedReloadEmail = resolveEmailToken(
            tc.expectedUiResult.reloadValues.email,
            scopedUser.email,
          );
          await expect(profilePage.emailInput).toHaveValue(expectedReloadEmail);
          await expect(profilePage.nameInput).toHaveValue(tc.expectedUiResult.reloadValues.name);
          await expect(profilePage.phoneInput).toHaveValue(tc.expectedUiResult.reloadValues.phone);
          await expect(profilePage.shippingAddressInput).toHaveValue(
            tc.expectedUiResult.reloadValues.shippingAddress,
          );
        }

        const persisted = await dataManager.getUserProfileByApi(scopedUser.token);
        expect(persisted).toMatchObject(expectedPersistedProfile);
      } else if (tc.expectedUiResult.expectNameValueMissing) {
        await expect(profilePage.nameInput).toHaveJSProperty('validity.valueMissing', true);
        expect(outcome.nameValidationMessage.trim().length).toBeGreaterThan(0);
        expect(outcome.dialogMessage).toBeNull();
        expect(outcome.apiStatus).toBeNull();

        await profilePage.reloadAuthenticated();
        await expect(profilePage.nameInput).toHaveValue(expectedBaseline.name);
        await expect(profilePage.phoneInput).toHaveValue(expectedBaseline.phone);
        await expect(profilePage.shippingAddressInput).toHaveValue(
          expectedBaseline.shipping_address,
        );

        const persisted = await dataManager.getUserProfileByApi(scopedUser.token);
        expect(persisted).toMatchObject(expectedPersistedProfile);
      } else {
        expect(outcome.dialogMessage, 'Phải hiển thị thông báo từ chối rõ ràng').not.toBeNull();
        if (tc.expectedUiResult.expectedDialogPattern) {
          expect(outcome.dialogMessage ?? '').toMatch(
            new RegExp(tc.expectedUiResult.expectedDialogPattern, 'i'),
          );
        }

        if (tc.expectedApiStatus === null) {
          expect(outcome.apiStatus).toBeNull();
        } else {
          expect(
            outcome.apiStatus === null || outcome.apiStatus === tc.expectedApiStatus,
          ).toBeTruthy();
        }

        await profilePage.reloadAuthenticated();
        await expect(profilePage.nameInput).toHaveValue(expectedBaseline.name);
        await expect(profilePage.phoneInput).toHaveValue(expectedBaseline.phone);
        await expect(profilePage.shippingAddressInput).toHaveValue(
          expectedBaseline.shipping_address,
        );

        const persisted = await dataManager.getUserProfileByApi(scopedUser.token);
        expect(persisted).toMatchObject(expectedPersistedProfile);
      }
    });
  }
});
