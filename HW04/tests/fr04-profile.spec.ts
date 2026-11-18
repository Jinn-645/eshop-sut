import { test, expect } from '../fixtures/test-fixtures';
import type { ProfileFormValues, ProfileSubmitOutcome } from '../pages/profile.page';
import type { TestUserSession, UserProfileRecord } from '../scripts/prepare-test-data';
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
    test(`${tc.tcId} [${tc.category}] - ${tc.title} (${tc.hw02Ref})`, async (
      { loginPage, profilePage, dataManager, createScopedUser, browserName },
      testInfo,
    ) => {
      // Nhánh kiểm thử Auth Guard khi chưa đăng nhập (HW04-FR04-TC05)
      if (!tc.precondition.authenticated || tc.input.action === 'visit_unauthenticated') {
        await test.step('Arrange: Xóa phiên đăng nhập hiện tại', async () => {
          await loginPage.clearUserSession();
        });

        await test.step('Act: Điều hướng trực tiếp tới /profile khi chưa đăng nhập', async () => {
          await profilePage.gotoUnauthenticated();
        });

        await test.step('Assert: Hiển thị yêu cầu đăng nhập và ẩn hoàn toàn biểu mẫu hồ sơ', async () => {
          // Pattern 1: Web-first visibility & text assertions
          await expect.soft(profilePage.unauthenticatedPrompt).toBeVisible();
          if (tc.expectedUiResult.unauthenticatedPrompt) {
            await expect
              .soft(profilePage.unauthenticatedPrompt)
              .toContainText(tc.expectedUiResult.unauthenticatedPrompt);
          }
          await expect.soft(profilePage.profileForm).toBeHidden();
          await expect.soft(profilePage.updateButton).toHaveCount(0);
        });
        return;
      }

      const rawBaseline = tc.precondition.baselineProfile;
      let scopedUser!: TestUserSession;
      let expectedBaseline!: BaselineProfileData;
      let expectedPersistedProfile!: BaselineProfileData;

      await test.step('Arrange: Tạo tài khoản cô lập theo browser/worker và mở trang /profile', async () => {
        scopedUser = await createScopedUser({
          name: rawBaseline.name,
          phone: rawBaseline.phone,
          shipping_address: rawBaseline.shipping_address,
        });
        expectedBaseline = resolveProfileObject(rawBaseline, scopedUser.email);
        expectedPersistedProfile = resolveProfileObject(
          tc.expectedPersistence.profile,
          scopedUser.email,
        );

        await loginPage.loginAsUser(scopedUser.email, scopedUser.password);
        await profilePage.gotoAuthenticated();
      });

      // Nhánh kiểm thử thuộc tính chỉ đọc của trường Email (HW04-FR04-TC04)
      if (tc.input.action === 'verify_email_readonly') {
        let currentValues!: ProfileFormValues;
        let persisted!: UserProfileRecord;

        await test.step('Act: Đọc trạng thái các trường trên trang /profile và API /api/users/me', async () => {
          currentValues = await profilePage.readFormValues();
          persisted = await dataManager.getUserProfileByApi(scopedUser.token);
        });

        await test.step('Assert: Ô Email hiển thị đúng tài khoản, bị khóa disabled và giữ nguyên role', async () => {
          const expectedEmail = resolveEmailToken(
            tc.expectedUiResult.expectedEmailValue,
            scopedUser.email,
          );

          // Pattern 1 & 2: Header text + DOM state / value assertions
          await expect
            .soft(loginPage.headerProfileGreeting)
            .toContainText(`Chào, ${expectedBaseline.name}`);
          await expect.soft(profilePage.emailInput).toBeDisabled();
          await expect.soft(profilePage.emailInput).not.toBeEditable();
          await expect.soft(profilePage.emailInput).toHaveValue(expectedEmail);
          expect
            .soft(currentValues.isEmailDisabled)
            .toBe(Boolean(tc.expectedUiResult.emailDisabled));

          // Pattern 4: Backend persistence object matching
          expect.soft(persisted).toMatchObject(expectedPersistedProfile);
        });
        return;
      }

      // Nhánh kiểm thử submit biểu mẫu cập nhật hồ sơ (TC01–03, TC06–15)
      let outcome!: ProfileSubmitOutcome;
      let valueMissingBeforeReload = false;

      await test.step('Act: Điền dữ liệu biểu mẫu và nhấn nút Cập nhật', async () => {
        await profilePage.fillProfileForm({
          name: tc.input.name,
          phone: tc.input.phone,
          shippingAddress: tc.input.shippingAddress,
        });
        outcome = await profilePage.submitAndCaptureOutcome();
        valueMissingBeforeReload = await profilePage.nameInput.evaluate(
          (el) => (el as HTMLInputElement).validity.valueMissing,
        );
      });

      await test.step('Assert: Kiểm tra đa tầng (UI Dialog/Validity, HTTP Status, Reload UI & API Persistence)', async () => {
        // 1. Kiểm tra phản hồi tức thời trên UI & Network (Pattern 2 & Pattern 3)
        if (tc.expectedUiResult.shouldAccept) {
          expect
            .soft(
              outcome.dialogMessage,
              `[${tc.tcId}] UI phải thông báo cập nhật thành công cho dữ liệu hợp lệ`,
            )
            .toBe(tc.expectedUiResult.expectedDialogText);
          expect
            .soft(
              outcome.apiStatus,
              `[${tc.tcId}] PUT /api/users/me phải trả về HTTP ${tc.expectedApiStatus}`,
            )
            .toBe(tc.expectedApiStatus);
        } else if (tc.expectedUiResult.expectNameValueMissing) {
          // Pattern 2: HTML5 Constraint Validation DOM property (tương thích đa trình duyệt)
          await expect
            .soft(
              profilePage.nameInput,
              `[${tc.tcId}] Trường Họ Tên rỗng phải bật cờ HTML5 validity.valueMissing = true`,
            )
            .toHaveJSProperty('validity.valueMissing', true);
          expect
            .soft(
              outcome.nameValidationMessage.trim().length,
              `[${tc.tcId}] Trình duyệt phải sinh thông điệp HTML5 validationMessage khác rỗng`,
            )
            .toBeGreaterThan(0);
          expect
            .soft(outcome.dialogMessage, `[${tc.tcId}] Không được bật JS alert khi HTML5 chặn submit`)
            .toBeNull();
          expect
            .soft(outcome.apiStatus, `[${tc.tcId}] Không được gửi PUT /api/users/me khi thiếu Họ Tên`)
            .toBeNull();
        } else {
          // Pattern 3: Khớp khẳng định mẫu thông báo lỗi từ chối & kiểm tra mã HTTP
          expect
            .soft(
              outcome.dialogMessage,
              `[${tc.tcId}] Hệ thống phải bật thông báo từ chối dữ liệu không hợp lệ`,
            )
            .not.toBeNull();
          if (tc.expectedUiResult.expectedDialogPattern) {
            expect
              .soft(
                outcome.dialogMessage ?? '',
                `[${tc.tcId}] Nội dung thông báo phải phản ánh lỗi dữ liệu không hợp lệ (không được báo thành công)`,
              )
              .toMatch(new RegExp(tc.expectedUiResult.expectedDialogPattern, 'i'));
          }

          if (tc.expectedApiStatus === null) {
            expect
              .soft(outcome.apiStatus, `[${tc.tcId}] UI validation phải chặn trước khi gọi API`)
              .toBeNull();
          } else {
            expect
              .soft(
                outcome.apiStatus === null || outcome.apiStatus === tc.expectedApiStatus,
                `[${tc.tcId}] Request phải bị chặn ở UI (null) hoặc bị Backend từ chối với HTTP ${tc.expectedApiStatus}, thực tế nhận: ${outcome.apiStatus}`,
              )
              .toBeTruthy();
          }
        }

        // 2. Luôn tải lại trang trước khi kết thúc để kiểm chứng Persistence & chụp đúng trạng thái sau F5 trên Screenshot lỗi
        await profilePage.reloadAuthenticated();
        const reloadedForm = await profilePage.readFormValues();
        const persistedApiProfile = await dataManager.getUserProfileByApi(scopedUser.token);

        // Đính kèm bằng chứng JSON chi tiết vào Playwright Report (bù đắp việc native window.alert tự đóng trước screenshot)
        await testInfo.attach('fr04-execution-evidence.json', {
          body: JSON.stringify(
            {
              tcId: tc.tcId,
              browser: browserName,
              input: tc.input,
              immediateOutcome: {
                dialogMessage: outcome.dialogMessage,
                nameValidationMessage: outcome.nameValidationMessage,
                valueMissingBeforeReload,
                apiStatus: outcome.apiStatus,
              },
              afterReloadUi: reloadedForm,
              afterReloadApi: persistedApiProfile,
            },
            null,
            2,
          ),
          contentType: 'application/json',
        });

        // 3. Kiểm tra giao diện sau khi Reload (Pattern 1 & Pattern 2)
        const expectedUiAfterReload = tc.expectedUiResult.reloadValues
          ? {
              email: resolveEmailToken(tc.expectedUiResult.reloadValues.email, scopedUser.email),
              name: tc.expectedUiResult.reloadValues.name,
              phone: tc.expectedUiResult.reloadValues.phone,
              shippingAddress: tc.expectedUiResult.reloadValues.shippingAddress,
            }
          : {
              email: expectedBaseline.email,
              name: expectedBaseline.name,
              phone: expectedBaseline.phone,
              shippingAddress: expectedBaseline.shipping_address,
            };

        await expect
          .soft(
            loginPage.headerProfileGreeting,
            `[${tc.tcId}] Lời chào trên thanh Header sau khi F5 phải khớp tên mong đợi`,
          )
          .toContainText(`Chào, ${expectedPersistedProfile.name}`, { timeout: 1_500 });
        await expect
          .soft(profilePage.emailInput, `[${tc.tcId}] Ô Email vẫn phải bị khóa sau khi reload`)
          .toBeDisabled({ timeout: 1_500 });
        await expect
          .soft(profilePage.emailInput, `[${tc.tcId}] Giá trị Email không được thay đổi`)
          .toHaveValue(expectedUiAfterReload.email, { timeout: 1_500 });
        await expect
          .soft(profilePage.nameInput, `[${tc.tcId}] Giá trị Họ Tên trên UI sau khi F5`)
          .toHaveValue(expectedUiAfterReload.name, { timeout: 1_500 });
        await expect
          .soft(profilePage.phoneInput, `[${tc.tcId}] Giá trị SĐT trên UI sau khi F5`)
          .toHaveValue(expectedUiAfterReload.phone, { timeout: 1_500 });
        await expect
          .soft(
            profilePage.shippingAddressInput,
            `[${tc.tcId}] Giá trị Địa chỉ giao hàng trên UI sau khi F5`,
          )
          .toHaveValue(expectedUiAfterReload.shippingAddress, { timeout: 1_500 });

        // 4. Kiểm tra dữ liệu bền vững trong Database qua GET /api/users/me (Pattern 4)
        expect
          .soft(
            persistedApiProfile,
            `[${tc.tcId}] Dữ liệu lưu trong Database (GET /api/users/me) phải khớp trạng thái kỳ vọng`,
          )
          .toMatchObject(expectedPersistedProfile);
      });
    });
  }
});
