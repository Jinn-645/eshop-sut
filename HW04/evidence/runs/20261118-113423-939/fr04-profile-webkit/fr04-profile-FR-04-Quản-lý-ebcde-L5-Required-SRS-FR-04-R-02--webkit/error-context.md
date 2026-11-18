# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr04-profile.spec.ts >> FR-04: Quản lý hồ sơ cá nhân (Data-Driven Web UI) >> HW04-FR04-TC14 [edge] - Chặn cập nhật hồ sơ khi bỏ trống trường bắt buộc Họ Tên (P04-TC-16 (UI HTML5 Required) / SRS FR-04 (R-02))
- Location: tests\fr04-profile.spec.ts:77:5

# Error details

```
Error: [HW04-FR04-TC14] Trường Họ Tên rỗng phải bật cờ HTML5 validity.valueMissing = true

expect(locator).toHaveJSProperty(expected) failed

Locator:  locator('form').filter({ has: getByRole('button', { name: 'Cập nhật' }) }).locator('div').filter({ has: locator('label').filter({ hasText: /^Họ Tên$/ }) }).getByRole('textbox')
Expected: true
Received: false
Timeout:  10000ms

Call log:
  - [HW04-FR04-TC14] Trường Họ Tên rỗng phải bật cờ HTML5 validity.valueMissing = true locator('form').filter({ has: getByRole('button', { name: 'Cập nhật' }) }).locator('div').filter({ has: locator('label').filter({ hasText: /^Họ Tên$/ }) }).getByRole('textbox') with timeout 10000ms
  - waiting for locator('form').filter({ has: getByRole('button', { name: 'Cập nhật' }) }).locator('div').filter({ has: locator('label').filter({ hasText: /^Họ Tên$/ }) }).getByRole('textbox')
    23 × locator resolved to <input required="" type="text" value="Test User" class="w-full border p-2 rounded"/>
       - unexpected value "false"

```

```yaml
- textbox: Test User
```

```
Error: [HW04-FR04-TC14] Trình duyệt phải sinh thông điệp HTML5 validationMessage khác rỗng

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
```

```
Error: [HW04-FR04-TC14] Không được bật JS alert khi HTML5 chặn submit

expect(received).toBeNull()

Received: "Số điện thoại không hợp lệ. Vui lòng nhập đúng 9-10 chữ số."
```

# Test source

```ts
  106 |       let scopedUser!: TestUserSession;
  107 |       let expectedBaseline!: BaselineProfileData;
  108 |       let expectedPersistedProfile!: BaselineProfileData;
  109 | 
  110 |       await test.step('Arrange: Tạo tài khoản cô lập theo browser/worker và mở trang /profile', async () => {
  111 |         scopedUser = await createScopedUser({
  112 |           name: rawBaseline.name,
  113 |           phone: rawBaseline.phone,
  114 |           shipping_address: rawBaseline.shipping_address,
  115 |         });
  116 |         expectedBaseline = resolveProfileObject(rawBaseline, scopedUser.email);
  117 |         expectedPersistedProfile = resolveProfileObject(
  118 |           tc.expectedPersistence.profile,
  119 |           scopedUser.email,
  120 |         );
  121 | 
  122 |         await loginPage.loginAsUser(scopedUser.email, scopedUser.password);
  123 |         await profilePage.gotoAuthenticated();
  124 |       });
  125 | 
  126 |       // Nhánh kiểm thử thuộc tính chỉ đọc của trường Email (HW04-FR04-TC04)
  127 |       if (tc.input.action === 'verify_email_readonly') {
  128 |         let currentValues!: ProfileFormValues;
  129 |         let persisted!: UserProfileRecord;
  130 | 
  131 |         await test.step('Act: Đọc trạng thái các trường trên trang /profile và API /api/users/me', async () => {
  132 |           currentValues = await profilePage.readFormValues();
  133 |           persisted = await dataManager.getUserProfileByApi(scopedUser.token);
  134 |         });
  135 | 
  136 |         await test.step('Assert: Ô Email hiển thị đúng tài khoản, bị khóa disabled và giữ nguyên role', async () => {
  137 |           const expectedEmail = resolveEmailToken(
  138 |             tc.expectedUiResult.expectedEmailValue,
  139 |             scopedUser.email,
  140 |           );
  141 | 
  142 |           // Pattern 1 & 2: Header text + DOM state / value assertions
  143 |           await expect
  144 |             .soft(loginPage.headerProfileGreeting)
  145 |             .toContainText(`Chào, ${expectedBaseline.name}`);
  146 |           await expect.soft(profilePage.emailInput).toBeDisabled();
  147 |           await expect.soft(profilePage.emailInput).not.toBeEditable();
  148 |           await expect.soft(profilePage.emailInput).toHaveValue(expectedEmail);
  149 |           expect
  150 |             .soft(currentValues.isEmailDisabled)
  151 |             .toBe(Boolean(tc.expectedUiResult.emailDisabled));
  152 | 
  153 |           // Pattern 4: Backend persistence object matching
  154 |           expect.soft(persisted).toMatchObject(expectedPersistedProfile);
  155 |         });
  156 |         return;
  157 |       }
  158 | 
  159 |       // Nhánh kiểm thử submit biểu mẫu cập nhật hồ sơ (TC01–03, TC06–15)
  160 |       let outcome!: ProfileSubmitOutcome;
  161 |       let valueMissingBeforeReload = false;
  162 | 
  163 |       await test.step('Act: Điền dữ liệu biểu mẫu và nhấn nút Cập nhật', async () => {
  164 |         await profilePage.fillProfileForm({
  165 |           name: tc.input.name,
  166 |           phone: tc.input.phone,
  167 |           shippingAddress: tc.input.shippingAddress,
  168 |         });
  169 |         outcome = await profilePage.submitAndCaptureOutcome();
  170 |         valueMissingBeforeReload = await profilePage.nameInput.evaluate(
  171 |           (el) => (el as HTMLInputElement).validity.valueMissing,
  172 |         );
  173 |       });
  174 | 
  175 |       await test.step('Assert: Kiểm tra đa tầng (UI Dialog/Validity, HTTP Status, Reload UI & API Persistence)', async () => {
  176 |         // 1. Kiểm tra phản hồi tức thời trên UI & Network (Pattern 2 & Pattern 3)
  177 |         if (tc.expectedUiResult.shouldAccept) {
  178 |           expect
  179 |             .soft(
  180 |               outcome.dialogMessage,
  181 |               `[${tc.tcId}] UI phải thông báo cập nhật thành công cho dữ liệu hợp lệ`,
  182 |             )
  183 |             .toBe(tc.expectedUiResult.expectedDialogText);
  184 |           expect
  185 |             .soft(
  186 |               outcome.apiStatus,
  187 |               `[${tc.tcId}] PUT /api/users/me phải trả về HTTP ${tc.expectedApiStatus}`,
  188 |             )
  189 |             .toBe(tc.expectedApiStatus);
  190 |         } else if (tc.expectedUiResult.expectNameValueMissing) {
  191 |           // Pattern 2: HTML5 Constraint Validation DOM property (tương thích đa trình duyệt)
  192 |           await expect
  193 |             .soft(
  194 |               profilePage.nameInput,
  195 |               `[${tc.tcId}] Trường Họ Tên rỗng phải bật cờ HTML5 validity.valueMissing = true`,
  196 |             )
  197 |             .toHaveJSProperty('validity.valueMissing', true);
  198 |           expect
  199 |             .soft(
  200 |               outcome.nameValidationMessage.trim().length,
  201 |               `[${tc.tcId}] Trình duyệt phải sinh thông điệp HTML5 validationMessage khác rỗng`,
  202 |             )
  203 |             .toBeGreaterThan(0);
  204 |           expect
  205 |             .soft(outcome.dialogMessage, `[${tc.tcId}] Không được bật JS alert khi HTML5 chặn submit`)
> 206 |             .toBeNull();
      |              ^ Error: [HW04-FR04-TC14] Không được bật JS alert khi HTML5 chặn submit
  207 |           expect
  208 |             .soft(outcome.apiStatus, `[${tc.tcId}] Không được gửi PUT /api/users/me khi thiếu Họ Tên`)
  209 |             .toBeNull();
  210 |         } else {
  211 |           // Pattern 3: Khớp khẳng định mẫu thông báo lỗi từ chối & kiểm tra mã HTTP
  212 |           expect
  213 |             .soft(
  214 |               outcome.dialogMessage,
  215 |               `[${tc.tcId}] Hệ thống phải bật thông báo từ chối dữ liệu không hợp lệ`,
  216 |             )
  217 |             .not.toBeNull();
  218 |           if (tc.expectedUiResult.expectedDialogPattern) {
  219 |             expect
  220 |               .soft(
  221 |                 outcome.dialogMessage ?? '',
  222 |                 `[${tc.tcId}] Nội dung thông báo phải phản ánh lỗi dữ liệu không hợp lệ (không được báo thành công)`,
  223 |               )
  224 |               .toMatch(new RegExp(tc.expectedUiResult.expectedDialogPattern, 'i'));
  225 |           }
  226 | 
  227 |           if (tc.expectedApiStatus === null) {
  228 |             expect
  229 |               .soft(outcome.apiStatus, `[${tc.tcId}] UI validation phải chặn trước khi gọi API`)
  230 |               .toBeNull();
  231 |           } else {
  232 |             expect
  233 |               .soft(
  234 |                 outcome.apiStatus === null || outcome.apiStatus === tc.expectedApiStatus,
  235 |                 `[${tc.tcId}] Request phải bị chặn ở UI (null) hoặc bị Backend từ chối với HTTP ${tc.expectedApiStatus}, thực tế nhận: ${outcome.apiStatus}`,
  236 |               )
  237 |               .toBeTruthy();
  238 |           }
  239 |         }
  240 | 
  241 |         // 2. Luôn tải lại trang trước khi kết thúc để kiểm chứng Persistence & chụp đúng trạng thái sau F5 trên Screenshot lỗi
  242 |         await profilePage.reloadAuthenticated();
  243 |         const reloadedForm = await profilePage.readFormValues();
  244 |         const persistedApiProfile = await dataManager.getUserProfileByApi(scopedUser.token);
  245 | 
  246 |         // Đính kèm bằng chứng JSON chi tiết vào Playwright Report (bù đắp việc native window.alert tự đóng trước screenshot)
  247 |         await testInfo.attach('fr04-execution-evidence.json', {
  248 |           body: JSON.stringify(
  249 |             {
  250 |               tcId: tc.tcId,
  251 |               browser: browserName,
  252 |               input: tc.input,
  253 |               immediateOutcome: {
  254 |                 dialogMessage: outcome.dialogMessage,
  255 |                 nameValidationMessage: outcome.nameValidationMessage,
  256 |                 valueMissingBeforeReload,
  257 |                 apiStatus: outcome.apiStatus,
  258 |               },
  259 |               afterReloadUi: reloadedForm,
  260 |               afterReloadApi: persistedApiProfile,
  261 |             },
  262 |             null,
  263 |             2,
  264 |           ),
  265 |           contentType: 'application/json',
  266 |         });
  267 | 
  268 |         // 3. Kiểm tra giao diện sau khi Reload (Pattern 1 & Pattern 2)
  269 |         const expectedUiAfterReload = tc.expectedUiResult.reloadValues
  270 |           ? {
  271 |               email: resolveEmailToken(tc.expectedUiResult.reloadValues.email, scopedUser.email),
  272 |               name: tc.expectedUiResult.reloadValues.name,
  273 |               phone: tc.expectedUiResult.reloadValues.phone,
  274 |               shippingAddress: tc.expectedUiResult.reloadValues.shippingAddress,
  275 |             }
  276 |           : {
  277 |               email: expectedBaseline.email,
  278 |               name: expectedBaseline.name,
  279 |               phone: expectedBaseline.phone,
  280 |               shippingAddress: expectedBaseline.shipping_address,
  281 |             };
  282 | 
  283 |         await expect
  284 |           .soft(
  285 |             loginPage.headerProfileGreeting,
  286 |             `[${tc.tcId}] Lời chào trên thanh Header sau khi F5 phải khớp tên mong đợi`,
  287 |           )
  288 |           .toContainText(`Chào, ${expectedPersistedProfile.name}`, { timeout: 1_500 });
  289 |         await expect
  290 |           .soft(profilePage.emailInput, `[${tc.tcId}] Ô Email vẫn phải bị khóa sau khi reload`)
  291 |           .toBeDisabled({ timeout: 1_500 });
  292 |         await expect
  293 |           .soft(profilePage.emailInput, `[${tc.tcId}] Giá trị Email không được thay đổi`)
  294 |           .toHaveValue(expectedUiAfterReload.email, { timeout: 1_500 });
  295 |         await expect
  296 |           .soft(profilePage.nameInput, `[${tc.tcId}] Giá trị Họ Tên trên UI sau khi F5`)
  297 |           .toHaveValue(expectedUiAfterReload.name, { timeout: 1_500 });
  298 |         await expect
  299 |           .soft(profilePage.phoneInput, `[${tc.tcId}] Giá trị SĐT trên UI sau khi F5`)
  300 |           .toHaveValue(expectedUiAfterReload.phone, { timeout: 1_500 });
  301 |         await expect
  302 |           .soft(
  303 |             profilePage.shippingAddressInput,
  304 |             `[${tc.tcId}] Giá trị Địa chỉ giao hàng trên UI sau khi F5`,
  305 |           )
  306 |           .toHaveValue(expectedUiAfterReload.shippingAddress, { timeout: 1_500 });
```