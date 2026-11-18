# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr04-profile.spec.ts >> FR-04: Quản lý hồ sơ cá nhân (Data-Driven Web UI) >> HW04-FR04-TC10 [negative] - Từ chối cập nhật khi SĐT đủ 10 chữ số nhưng sai tiền tố (không bắt đầu bằng 0) (P04-TC-07 / P04-TC-11)
- Location: tests\fr04-profile.spec.ts:77:5

# Error details

```
Error: [HW04-FR04-TC10] Nội dung thông báo phải phản ánh lỗi dữ liệu không hợp lệ (không được báo thành công)

expect(received).toMatch(expected)

Expected pattern: /không hợp lệ/i
Received string:  "Cập nhật thành công!"
```

```
Error: [HW04-FR04-TC10] Request phải bị chặn ở UI (null) hoặc bị Backend từ chối với HTTP 400, thực tế nhận: 200

expect(received).toBeTruthy()

Received: false
```

```
Error: [HW04-FR04-TC10] Lời chào trên thanh Header sau khi F5 phải khớp tên mong đợi

expect(locator).toContainText(expected) failed

Locator: getByRole('link', { name: /Chào,/ })
Expected substring: "Chào, Test User"
Received string:    "Chào, Modified Name"
Timeout: 1500ms

Call log:
  - [HW04-FR04-TC10] Lời chào trên thanh Header sau khi F5 phải khớp tên mong đợi getByRole('link', { name: /Chào,/ }) with timeout 1500ms
  - waiting for getByRole('link', { name: /Chào,/ })
    15 × locator resolved to <a href="/profile" data-discover="true" class="hover:underline text-yellow-300">…</a>
       - unexpected value "Chào, Modified Name"

```

```yaml
- link "Chào, Modified Name":
  - /url: /profile
```

```
Error: [HW04-FR04-TC10] Giá trị Họ Tên trên UI sau khi F5

expect(locator).toHaveValue(expected) failed

Locator:  locator('form').filter({ has: getByRole('button', { name: 'Cập nhật' }) }).locator('div').filter({ has: locator('label').filter({ hasText: /^Họ Tên$/ }) }).getByRole('textbox')
Expected: "Test User"
Received: "Modified Name"
Timeout:  1500ms

Call log:
  - [HW04-FR04-TC10] Giá trị Họ Tên trên UI sau khi F5 locator('form').filter({ has: getByRole('button', { name: 'Cập nhật' }) }).locator('div').filter({ has: locator('label').filter({ hasText: /^Họ Tên$/ }) }).getByRole('textbox') with timeout 1500ms
  - waiting for locator('form').filter({ has: getByRole('button', { name: 'Cập nhật' }) }).locator('div').filter({ has: locator('label').filter({ hasText: /^Họ Tên$/ }) }).getByRole('textbox')
    15 × locator resolved to <input required="" type="text" value="Modified Name" class="w-full border p-2 rounded"/>
       - unexpected value "Modified Name"

```

```yaml
- textbox: Modified Name
```

```
Error: [HW04-FR04-TC10] Giá trị SĐT trên UI sau khi F5

expect(locator).toHaveValue(expected) failed

Locator:  getByPlaceholder('VD: 0912345678')
Expected: "0987654321"
Received: "1912345667"
Timeout:  1500ms

Call log:
  - [HW04-FR04-TC10] Giá trị SĐT trên UI sau khi F5 getByPlaceholder('VD: 0912345678') with timeout 1500ms
  - waiting for getByPlaceholder('VD: 0912345678')
    15 × locator resolved to <input type="text" value="1912345667" placeholder="VD: 0912345678" class="w-full border p-2 rounded"/>
       - unexpected value "1912345667"

```

```yaml
- 'textbox "VD: 0912345678"': "1912345667"
```

```
Error: [HW04-FR04-TC10] Giá trị Địa chỉ giao hàng trên UI sau khi F5

expect(locator).toHaveValue(expected) failed

Locator:  getByPlaceholder('Nhập địa chỉ của bạn')
Expected: "100 Nguyen Hue, Q1, TP.HCM"
Received: "99 Hai Ba Trung"
Timeout:  1500ms

Call log:
  - [HW04-FR04-TC10] Giá trị Địa chỉ giao hàng trên UI sau khi F5 getByPlaceholder('Nhập địa chỉ của bạn') with timeout 1500ms
  - waiting for getByPlaceholder('Nhập địa chỉ của bạn')
    15 × locator resolved to <textarea placeholder="Nhập địa chỉ của bạn" class="w-full border p-2 rounded h-24">99 Hai Ba Trung</textarea>
       - unexpected value "99 Hai Ba Trung"

```

```yaml
- textbox "Nhập địa chỉ của bạn": 99 Hai Ba Trung
```

```
Error: [HW04-FR04-TC10] Dữ liệu lưu trong Database (GET /api/users/me) phải khớp trạng thái kỳ vọng

expect(received).toMatchObject(expected)

- Expected  - 3
+ Received  + 3

  Object {
    "email": "hw04.chromiumw3.17949764862982769@eshop.local",
-   "name": "Test User",
-   "phone": "0987654321",
+   "name": "Modified Name",
+   "phone": "1912345667",
    "role": "user",
-   "shipping_address": "100 Nguyen Hue, Q1, TP.HCM",
+   "shipping_address": "99 Hai Ba Trung",
  }
```

# Test source

```ts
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
  307 | 
  308 |         // 4. Kiểm tra dữ liệu bền vững trong Database qua GET /api/users/me (Pattern 4)
  309 |         expect
  310 |           .soft(
  311 |             persistedApiProfile,
  312 |             `[${tc.tcId}] Dữ liệu lưu trong Database (GET /api/users/me) phải khớp trạng thái kỳ vọng`,
  313 |           )
> 314 |           .toMatchObject(expectedPersistedProfile);
      |            ^ Error: [HW04-FR04-TC10] Dữ liệu lưu trong Database (GET /api/users/me) phải khớp trạng thái kỳ vọng
  315 |       });
  316 |     });
  317 |   }
  318 | });
  319 | 
```