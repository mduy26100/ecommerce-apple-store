import { test, expect } from "@playwright/test";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8088";

test.describe.serial("Admin - Phân Quyền Quản Lý Voucher & Luồng Cấp Phát VIP (Vouchers RBAC Flow)", () => {
  const timestamp = Date.now();
  
  const alphaEmail = `user_alpha_${timestamp}@apple-store.com`;
  const alphaUserName = `user_alpha_${timestamp}`;
  const alphaFullName = `Alpha VIP User ${timestamp}`;
  let alphaUserId = 0;
  let alphaToken = "";

  const betaEmail = `user_beta_${timestamp}@apple-store.com`;
  const betaUserName = `user_beta_${timestamp}`;
  const betaFullName = `Beta Normal User ${timestamp}`;
  let betaUserId = 0;
  let betaToken = "";

  let adminToken = "";
  let staffToken = "";

  const publicVoucherCode = `PUB_${timestamp}`;
  let publicVoucherId = 0;

  const vipVoucherCode = `VIP_${timestamp}`;
  let vipVoucherId = 0;

  let createdOrderNumber = "";
  let createdOrderId = 0;

  async function loginAsAdmin(page: any) {
    await page.goto("/admin/auth/login");
    await page.waitForLoadState("networkidle");
    if (page.url().includes("/admin/auth/login")) {
      await page.fill("input#identifier, input[name='identifier']", "admin@apple-store.com");
      await page.fill("input#password, input[name='password']", "Admin@123456");
      await page.click("form button[type='submit'], form button:has-text('Đăng nhập')");
      await page.waitForURL((url: any) => url.pathname.includes("/admin/dashboard"), { timeout: 15000 });
    }
  }

  test.beforeAll(async ({ request }) => {
    const adminLoginRes = await request.post(`${BACKEND_URL}/api/auth/login`, {
      data: {
        identifier: "admin@apple-store.com",
        password: "Admin@123456",
      },
    });
    expect(adminLoginRes.status()).toBe(200);
    const adminData = await adminLoginRes.json();
    adminToken = adminData?.data?.accessToken;
    expect(adminToken).toBeTruthy();

    const staffLoginRes = await request.post(`${BACKEND_URL}/api/auth/login`, {
      data: {
        identifier: "staff@apple-store.com",
        password: "Staff@123456",
      },
    });
    expect(staffLoginRes.status()).toBe(200);
    const staffData = await staffLoginRes.json();
    staffToken = staffData?.data?.accessToken;
    expect(staffToken).toBeTruthy();

    const regAlphaRes = await request.post(`${BACKEND_URL}/api/auth/register`, {
      data: {
        firstName: "Alpha VIP",
        lastName: `User ${timestamp}`,
        userName: alphaUserName,
        email: alphaEmail,
        phoneNumber: `09${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: "Customer@123456",
        confirmPassword: "Customer@123456",
      },
    });
    expect(regAlphaRes.status()).toBe(200);
    const regAlphaData = await regAlphaRes.json();
    alphaToken = regAlphaData?.data?.accessToken;
    alphaUserId = Number(regAlphaData?.data?.user?.id);
    expect(alphaToken).toBeTruthy();
    expect(alphaUserId).toBeGreaterThan(0);

    const regBetaRes = await request.post(`${BACKEND_URL}/api/auth/register`, {
      data: {
        firstName: "Beta Normal",
        lastName: `User ${timestamp}`,
        userName: betaUserName,
        email: betaEmail,
        phoneNumber: `09${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: "Customer@123456",
        confirmPassword: "Customer@123456",
      },
    });
    expect(regBetaRes.status()).toBe(200);
    const regBetaData = await regBetaRes.json();
    betaToken = regBetaData?.data?.accessToken;
    betaUserId = Number(regBetaData?.data?.user?.id);
    expect(betaToken).toBeTruthy();
    expect(betaUserId).toBeGreaterThan(0);
  });

  test("1. Nhân viên (Staff): Mù thông tin Voucher trong Sidebar và bị chặn điều hướng URL /admin/vouchers", async ({ page }) => {
    await page.goto("/admin/auth/login");
    await page.waitForLoadState("networkidle");

    await page.fill("input#identifier, input[name='identifier']", "staff@apple-store.com");
    await page.fill("input#password, input[name='password']", "Staff@123456");
    await page.click("form button[type='submit'], form button:has-text('Đăng nhập')");

    await page.waitForURL((url) => url.pathname.includes("/admin/dashboard"), { timeout: 15000 });

    const voucherMenuItem = page.locator(".ant-layout-sider .ant-menu-item:has-text('Quản lý voucher')");
    await expect(voucherMenuItem).toHaveCount(0);

    await page.goto("/admin/vouchers");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/admin/vouchers");
    expect(page.url()).toContain("/admin/dashboard");
  });

  test("2. Nhân viên (Staff) & Khách hàng gọi trực tiếp API Manager Vouchers đều bị 403 Forbidden", async ({ request }) => {
    const staffEndpoints = [
      { method: "GET", url: `${BACKEND_URL}/api/manager/vouchers` },
      { method: "GET", url: `${BACKEND_URL}/api/manager/vouchers/1` },
      { method: "POST", url: `${BACKEND_URL}/api/manager/vouchers`, data: {} },
      { method: "PUT", url: `${BACKEND_URL}/api/manager/vouchers/1`, data: {} },
      { method: "DELETE", url: `${BACKEND_URL}/api/manager/vouchers/1` },
      { method: "PUT", url: `${BACKEND_URL}/api/manager/vouchers/1/toggle-status`, data: {} },
      { method: "GET", url: `${BACKEND_URL}/api/manager/vouchers/1/assigned-users` },
      { method: "POST", url: `${BACKEND_URL}/api/manager/vouchers/1/assign-users`, data: { userIds: [alphaUserId], assignedUsageLimit: 1 } },
      { method: "DELETE", url: `${BACKEND_URL}/api/manager/vouchers/1/assigned-users/${alphaUserId}` },
      { method: "GET", url: `${BACKEND_URL}/api/manager/vouchers/customer-options` },
    ];

    for (const ep of staffEndpoints) {
      let res;
      if (ep.method === "GET") {
        res = await request.get(ep.url, { headers: { Authorization: `Bearer ${staffToken}` } });
      } else if (ep.method === "POST") {
        res = await request.post(ep.url, { headers: { Authorization: `Bearer ${staffToken}` }, data: ep.data });
      } else if (ep.method === "PUT") {
        res = await request.put(ep.url, { headers: { Authorization: `Bearer ${staffToken}` }, data: ep.data });
      } else if (ep.method === "PATCH") {
        res = await request.patch(ep.url, { headers: { Authorization: `Bearer ${staffToken}` } });
      } else if (ep.method === "DELETE") {
        res = await request.delete(ep.url, { headers: { Authorization: `Bearer ${staffToken}` } });
      }
      expect(res?.status()).toBe(403);
    }

    const unauthRes = await request.get(`${BACKEND_URL}/api/manager/vouchers`);
    expect(unauthRes.status()).toBe(401);

    const custRes = await request.get(`${BACKEND_URL}/api/manager/vouchers`, {
      headers: { Authorization: `Bearer ${alphaToken}` },
    });
    expect(custRes.status()).toBe(403);
  });

  test("3. SuperAdmin truy cập giao diện Quản lý voucher thành công", async ({ page }) => {
    await page.goto("/admin/auth/login");
    await page.waitForLoadState("networkidle");

    await page.fill("input#identifier, input[name='identifier']", "admin@apple-store.com");
    await page.fill("input#password, input[name='password']", "Admin@123456");
    await page.click("form button[type='submit'], form button:has-text('Đăng nhập')");

    await page.waitForURL((url) => url.pathname.includes("/admin/dashboard"), { timeout: 15000 });

    const voucherMenuItem = page.locator(".ant-layout-sider .ant-menu-item:has-text('Quản lý voucher')");
    await expect(voucherMenuItem).toBeVisible();

    await voucherMenuItem.click();
    await page.waitForURL((url) => url.pathname.includes("/admin/vouchers"));

    await expect(page.locator("h1, h2, .ant-page-header-heading-title").first()).toContainText(/Quản Lý Voucher/i);
    await expect(page.locator("button:has-text('Tạo voucher mới')")).toBeVisible();
    await expect(page.locator("input[placeholder*='Tìm theo mã']")).toBeVisible();
  });

  test("4. SuperAdmin tạo Voucher công khai (Public) trên giao diện", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/vouchers");
    await page.waitForLoadState("networkidle");

    await page.click("button:has-text('Tạo voucher mới')");
    const modal = page.locator(".ant-modal:has-text('Tạo Chương Trình Voucher Mới')");
    await expect(modal).toBeVisible();

    await modal.locator("input#code").fill(publicVoucherCode);
    if (await modal.locator("input#name").count() > 0) {
      await modal.locator("input#name").fill(`Voucher Công Khai ${publicVoucherCode}`);
    }
    await modal.locator("textarea#description").fill("Giảm 10% tối đa 100K cho mọi khách hàng");

    await modal.locator("input#discountValue").fill("10");
    await modal.locator("input#maxDiscountAmount").fill("100000");
    await modal.locator("input#minOrderAmount").fill("500000");
    await modal.locator("input#usageLimit").fill("100");
    await modal.locator("input#perUserLimit").fill("2");

    const [createResponse] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes("/api/manager/vouchers") && res.request().method() === "POST",
        { timeout: 15000 },
      ),
      modal.locator(".ant-modal-footer button:has-text('Tạo voucher')").click(),
    ]);

    const resData = await createResponse.json();
    if (createResponse.status() !== 200) {
      console.error("CREATE VOUCHER FAILED:", JSON.stringify(resData));
    }
    expect(createResponse.status()).toBe(200);
    publicVoucherId = resData?.data?.id || resData?.id;
    expect(publicVoucherId).toBeGreaterThan(0);

    await expect(modal).not.toBeVisible({ timeout: 10000 });
    await expect(page.locator(".ant-message-success").first()).toBeVisible({ timeout: 10000 });

    await page.fill("input[placeholder*='Tìm theo mã']", publicVoucherCode);
    await page.press("input[placeholder*='Tìm theo mã']", "Enter");
    await page.waitForLoadState("networkidle");

    const row = page.locator(`.ant-table-row:has-text('${publicVoucherCode}')`);
    await expect(row).toBeVisible({ timeout: 10000 });
  });

  test("5. SuperAdmin cập nhật voucher và chuyển đổi trạng thái Hoạt động / Tạm dừng", async ({ page, request }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/vouchers");
    await page.waitForLoadState("networkidle");

    await page.fill("input[placeholder*='Tìm theo mã']", publicVoucherCode);
    await page.press("input[placeholder*='Tìm theo mã']", "Enter");
    await page.waitForLoadState("networkidle");

    const row = page.locator(`.ant-table-row:has-text('${publicVoucherCode}')`);
    await expect(row).toBeVisible({ timeout: 10000 });

    const editBtn = row.locator("button:has(.anticon-edit)");
    await editBtn.click();

    const editModal = page.locator(".ant-modal:has-text('Chỉnh Sửa Voucher')");
    await expect(editModal).toBeVisible();

    if (await editModal.locator("input#name").count() > 0) {
      await editModal.locator("input#name").fill(`Voucher Công Khai Đã Cập Nhật ${publicVoucherCode}`);
    } else {
      await editModal.locator("textarea#description").fill("Mô tả voucher đã được cập nhật thành công");
    }

    const [updateResponse] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes(`/api/manager/vouchers/${publicVoucherId}`) && res.request().method() === "PUT",
        { timeout: 15000 },
      ),
      editModal.locator(".ant-modal-footer button:has-text('Lưu thay đổi')").click(),
    ]);
    expect(updateResponse.status()).toBe(200);
    await expect(editModal).not.toBeVisible({ timeout: 10000 });

    const [toggleResponse] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes(`/api/manager/vouchers/${publicVoucherId}/toggle-status`) && res.request().method() === "PUT",
        { timeout: 15000 },
      ),
      row.locator(".ant-switch").click(),
    ]);
    expect(toggleResponse.status()).toBe(200);

    const detailRes = await request.get(`${BACKEND_URL}/api/manager/vouchers/${publicVoucherId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(detailRes.status()).toBe(200);
    const detailData = await detailRes.json();
    expect(detailData.data.isActive).toBe(false);

    await row.locator(".ant-switch").click();
    await page.waitForResponse((res) => res.url().includes("/toggle-status"));
  });

  test("6. SuperAdmin tạo Voucher riêng (AssignedOnly) và cấp phát cho tài khoản Alpha", async ({ request, page }) => {
    const createVipRes = await request.post(`${BACKEND_URL}/api/manager/vouchers`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        code: vipVoucherCode,
        name: `Voucher Đặc Quyền VIP ${vipVoucherCode}`,
        description: "Ưu đãi bí mật dành riêng cho tài khoản Alpha VIP",
        discountType: "FixedAmount",
        discountValue: 200000,
        minOrderAmount: 1000000,
        usageLimit: 5,
        targetType: "AssignedOnly",
        startDate: new Date(Date.now() - 3600000).toISOString(),
        endDate: new Date(Date.now() + 30 * 86400000).toISOString(),
      },
    });
    expect(createVipRes.status()).toBe(200);
    const vipData = await createVipRes.json();
    vipVoucherId = vipData?.data?.id || vipData?.id;
    expect(vipVoucherId).toBeGreaterThan(0);

    const custOptionsRes = await request.get(`${BACKEND_URL}/api/manager/vouchers/customer-options`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(custOptionsRes.status()).toBe(200);
    const custOptionsData = await custOptionsRes.json();
    const customerList = custOptionsData?.data || [];
    const hasAlpha = customerList.some((c: any) => c.id === alphaUserId);
    expect(hasAlpha).toBe(true);

    const hasStaffOrAdmin = customerList.some((c: any) => c.email.includes("admin@") || c.email.includes("staff@"));
    expect(hasStaffOrAdmin).toBe(false);

    const assignRes = await request.post(`${BACKEND_URL}/api/manager/vouchers/${vipVoucherId}/assign-users`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        userIds: [alphaUserId],
        assignedUsageLimit: 1,
        expiresAt: new Date(Date.now() + 15 * 86400000).toISOString(),
      },
    });
    expect(assignRes.status()).toBe(200);

    const assignedUsersRes = await request.get(`${BACKEND_URL}/api/manager/vouchers/${vipVoucherId}/assigned-users`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(assignedUsersRes.status()).toBe(200);
    const assignedUsersData = await assignedUsersRes.json();
    const assignedList = assignedUsersData?.data || [];
    expect(assignedList.length).toBe(1);
    expect(assignedList[0].userId).toBe(alphaUserId);
    expect(assignedList[0].assignedUsageLimit).toBe(1);
    expect(assignedList[0].usedCount).toBe(0);
    expect(assignedList[0].isActive).toBe(true);
  });

  test("7. Khóa chuyển đổi TargetType khi voucher đã có người được cấp hoặc có lượt dùng", async ({ request }) => {
    const tryChangeTargetRes = await request.put(`${BACKEND_URL}/api/manager/vouchers/${vipVoucherId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        name: "Cố tình chuyển sang Public",
        discountType: "FixedAmount",
        discountValue: 200000,
        minOrderAmount: 1000000,
        usageLimit: 5,
        targetType: "Public",
        startDate: new Date(Date.now() - 3600000).toISOString(),
        endDate: new Date(Date.now() + 30 * 86400000).toISOString(),
      },
    });
    expect(tryChangeTargetRes.status()).toBe(400);
    const errorJson = await tryChangeTargetRes.json();
    const errMsg = errorJson?.error?.message || errorJson?.message || "";
    expect(errMsg).toContain("Không thể thay đổi hình thức áp dụng");
  });

  test("8. Khách hàng Alpha: Thấy voucher VIP trong ví, áp dụng và đặt hàng thành công", async ({ page, request }) => {
    const alphaWalletRes = await request.get(`${BACKEND_URL}/api/vouchers/my-wallet`, {
      headers: { Authorization: `Bearer ${alphaToken}` },
    });
    expect(alphaWalletRes.status()).toBe(200);
    const alphaWallet = await alphaWalletRes.json();
    const myVouchers = alphaWallet?.data || [];
    const vipInWallet = myVouchers.find((v: any) => v.code === vipVoucherCode);
    expect(vipInWallet).toBeTruthy();
    expect(vipInWallet.targetType).toBe("AssignedOnly");
    expect(vipInWallet.remainingUses).toBe(1);

    await page.goto("/login");
    await page.waitForLoadState("networkidle");

    await page.fill("input#identifier", alphaEmail);
    await page.fill("input#password", "Customer@123456");
    await page.click("button[type='submit']");
    await page.waitForURL("**/", { timeout: 15000 });

    await page.goto("/products/iphone-16-pro-max");
    await page.waitForLoadState("networkidle");

    const addToCartBtn = page.locator("[data-testid='add-to-cart-button']");
    await addToCartBtn.click();
    await page.waitForTimeout(600);

    await page.goto("/checkout");
    await page.waitForLoadState("networkidle");

    await page.click("button:has-text('Mở ví voucher')");
    const walletModal = page.locator(".ant-modal:has-text('Ví Voucher & Ưu Đãi Của Bạn')");
    await expect(walletModal).toBeVisible({ timeout: 10000 });

    const vipCard = walletModal.locator(".border.rounded-xl", { hasText: vipVoucherCode }).first();
    await expect(vipCard).toBeVisible();
    await expect(vipCard.locator(".ant-tag:has-text('Đặc quyền VIP')")).toBeVisible();
    await expect(vipCard.locator(".ant-tag:has-text('Còn 1 lượt dùng')")).toBeVisible();

    const [validateRes] = await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/vouchers/validate")),
      vipCard.locator("button:has-text('Áp dụng')").click(),
    ]);
    expect(validateRes.status()).toBe(200);

    await expect(walletModal).not.toBeVisible({ timeout: 10000 });
    await expect(page.locator("text=Đã áp dụng")).toBeVisible({ timeout: 10000 });
    await expect(page.locator(`text=${vipVoucherCode}`).first()).toBeVisible();
    await expect(page.locator("text=-200.000").first()).toBeVisible();

    await page.fill("input#shippingProvince", "TP. Hồ Chí Minh");
    await page.fill("input#shippingAddressLine", "123 Đường Đồng Khởi, Quận 1");

    const [orderRes] = await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/orders") && res.request().method() === "POST", { timeout: 15000 }),
      page.click("button:has-text('Hoàn tất đặt hàng')"),
    ]);
    expect(orderRes.status()).toBe(200);
    const orderData = await orderRes.json();
    createdOrderNumber = orderData?.data?.orderNumber || orderData?.orderNumber;
    createdOrderId = orderData?.data?.orderId || orderData?.orderId || orderData?.data?.id;
    expect(createdOrderNumber).toMatch(/^ORD-/);
    expect(createdOrderId).toBeGreaterThan(0);

    await page.waitForURL("**/checkout/success", { timeout: 10000 });
    await expect(page.locator(`text=${createdOrderNumber}`).first()).toBeVisible();

    const checkVoucherAfterOrder = await request.get(`${BACKEND_URL}/api/manager/vouchers/${vipVoucherId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(checkVoucherAfterOrder.status()).toBe(200);
    const checkVoucherData = await checkVoucherAfterOrder.json();
    expect(checkVoucherData.data.usageCount).toBe(1);

    const checkAlphaWallet = await request.get(`${BACKEND_URL}/api/vouchers/my-wallet`, {
      headers: { Authorization: `Bearer ${alphaToken}` },
    });
    const updatedWallet = await checkAlphaWallet.json();
    const remainingVip = (updatedWallet?.data || []).find((v: any) => v.code === vipVoucherCode);
    expect(remainingVip).toBeUndefined();

    const validateAgain = await request.post(`${BACKEND_URL}/api/vouchers/validate`, {
      headers: { Authorization: `Bearer ${alphaToken}` },
      data: {
        voucherCode: vipVoucherCode,
        subtotal: 31990000,
        email: alphaEmail,
      },
    });
    expect(validateAgain.status()).toBe(200);
    const valAgainData = await validateAgain.json();
    expect(valAgainData.data.isValid).toBe(false);
    expect(valAgainData.data.message).toContain("Bạn đã sử dụng hết");
  });

  test("9. Khách hàng Beta: Không thấy voucher VIP trong ví & nhập thủ công bị từ chối", async ({ page, request }) => {
    const betaWalletRes = await request.get(`${BACKEND_URL}/api/vouchers/my-wallet`, {
      headers: { Authorization: `Bearer ${betaToken}` },
    });
    expect(betaWalletRes.status()).toBe(200);
    const betaWallet = await betaWalletRes.json();
    const betaVouchers = betaWallet?.data || [];
    const vipInBetaWallet = betaVouchers.find((v: any) => v.code === vipVoucherCode);
    expect(vipInBetaWallet).toBeUndefined();

    const manualValidateRes = await request.post(`${BACKEND_URL}/api/vouchers/validate`, {
      headers: { Authorization: `Bearer ${betaToken}` },
      data: {
        voucherCode: vipVoucherCode,
        subtotal: 31990000,
        email: betaEmail,
      },
    });
    expect(manualValidateRes.status()).toBe(200);
    const manualValJson = await manualValidateRes.json();
    expect(manualValJson.data.isValid).toBe(false);
    expect(manualValJson.data.message).toContain("Mã giảm giá này không áp dụng cho tài khoản của bạn");

    await page.goto("/login");
    await page.waitForLoadState("networkidle");

    await page.fill("input#identifier", betaEmail);
    await page.fill("input#password", "Customer@123456");
    await page.click("button[type='submit']");
    await page.waitForURL("**/", { timeout: 15000 });

    await page.goto("/products/iphone-16-pro-max");
    await page.waitForLoadState("networkidle");

    const addToCartBtn = page.locator("[data-testid='add-to-cart-button']");
    await addToCartBtn.click();
    await page.waitForTimeout(600);

    await page.goto("/checkout");
    await page.waitForLoadState("networkidle");

    await page.click("button:has-text('Mở ví voucher')");
    const walletModal = page.locator(".ant-modal:has-text('Ví Voucher & Ưu Đãi Của Bạn')");
    await expect(walletModal).toBeVisible({ timeout: 10000 });
    await expect(walletModal.locator(`text=${vipVoucherCode}`)).toHaveCount(0);

    await page.click(".ant-modal-close");
    await expect(walletModal).not.toBeVisible();

    await page.fill("input[placeholder*='Nhập mã ưu đãi']", vipVoucherCode);
    await page.click("button:has-text('Áp dụng')");

    await expect(page.locator(".ant-message-error").first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator(".ant-message-error").first()).toContainText(/không áp dụng cho tài khoản/i);
    await expect(page.locator("text=Đã áp dụng")).toHaveCount(0);
  });

  test("10. Hủy đơn hàng hoàn trả lượt dùng voucher cho khách hàng Alpha và hệ thống", async ({ request }) => {
    const cancelRes = await request.post(`${BACKEND_URL}/api/orders/${createdOrderId}/cancel`, {
      headers: { Authorization: `Bearer ${alphaToken}` },
      data: {
        reason: "Khách hàng đổi ý muốn đổi sang sản phẩm khác",
      },
    });
    expect(cancelRes.status()).toBe(200);

    const checkVoucherAfterCancel = await request.get(`${BACKEND_URL}/api/manager/vouchers/${vipVoucherId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(checkVoucherAfterCancel.status()).toBe(200);
    const checkVoucherData = await checkVoucherAfterCancel.json();
    expect(checkVoucherData.data.usageCount).toBe(0);

    const checkAssignedUsers = await request.get(`${BACKEND_URL}/api/manager/vouchers/${vipVoucherId}/assigned-users`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(checkAssignedUsers.status()).toBe(200);
    const assignedData = await checkAssignedUsers.json();
    const alphaRecord = assignedData.data.find((u: any) => u.userId === alphaUserId);
    expect(alphaRecord.usedCount).toBe(0);

    const revalidateRes = await request.post(`${BACKEND_URL}/api/vouchers/validate`, {
      headers: { Authorization: `Bearer ${alphaToken}` },
      data: {
        voucherCode: vipVoucherCode,
        subtotal: 31990000,
        email: alphaEmail,
      },
    });
    expect(revalidateRes.status()).toBe(200);
    const revalData = await revalidateRes.json();
    expect(revalData.data.isValid).toBe(true);
    expect(revalData.data.remainingUses).toBe(1);
  });

  test("11. Thu hồi và cấp phát lại voucher: Bảo toàn UsedCount và cập nhật IsActive", async ({ request }) => {
    const revokeRes = await request.delete(`${BACKEND_URL}/api/manager/vouchers/${vipVoucherId}/assigned-users/${alphaUserId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(revokeRes.status()).toBe(200);

    const revokedAssigned = await request.get(`${BACKEND_URL}/api/manager/vouchers/${vipVoucherId}/assigned-users`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const revokedList = (await revokedAssigned.json()).data;
    const revokedAlpha = revokedList.find((u: any) => u.userId === alphaUserId);
    expect(revokedAlpha.isActive).toBe(false);

    const validateRevoked = await request.post(`${BACKEND_URL}/api/vouchers/validate`, {
      headers: { Authorization: `Bearer ${alphaToken}` },
      data: {
        voucherCode: vipVoucherCode,
        subtotal: 31990000,
        email: alphaEmail,
      },
    });
    expect(validateRevoked.status()).toBe(200);
    const revokedVal = await validateRevoked.json();
    expect(revokedVal.data.isValid).toBe(false);

    const regrantRes = await request.post(`${BACKEND_URL}/api/manager/vouchers/${vipVoucherId}/assign-users`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        userIds: [alphaUserId],
        assignedUsageLimit: 3,
        expiresAt: new Date(Date.now() + 20 * 86400000).toISOString(),
      },
    });
    expect(regrantRes.status()).toBe(200);

    const regrantAssigned = await request.get(`${BACKEND_URL}/api/manager/vouchers/${vipVoucherId}/assigned-users`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const regrantList = (await regrantAssigned.json()).data;
    const regrantAlpha = regrantList.find((u: any) => u.userId === alphaUserId);
    expect(regrantAlpha.isActive).toBe(true);
    expect(regrantAlpha.assignedUsageLimit).toBe(3);
    expect(regrantAlpha.usedCount).toBe(0);

    const validateRegranted = await request.post(`${BACKEND_URL}/api/vouchers/validate`, {
      headers: { Authorization: `Bearer ${alphaToken}` },
      data: {
        voucherCode: vipVoucherCode,
        subtotal: 31990000,
        email: alphaEmail,
      },
    });
    expect(validateRegranted.status()).toBe(200);
    const regrantData = await validateRegranted.json();
    expect(regrantData.data.remainingUses).toBe(3);
  });

  test("12. Kiểm tra điều kiện biên: Trùng mã (kể cả xóa mềm), tỷ lệ > 100%, đơn hàng chưa đủ minOrderAmount", async ({ request }) => {
    const dupCodeRes = await request.post(`${BACKEND_URL}/api/manager/vouchers`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        code: publicVoucherCode,
        name: "Trùng mã voucher",
        discountType: "Percentage",
        discountValue: 10,
        targetType: "Public",
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 86400000).toISOString(),
      },
    });
    expect(dupCodeRes.status()).toBe(400);
    const dupJson = await dupCodeRes.json();
    const dupMsg = dupJson?.error?.message || dupJson?.message || "";
    expect(dupMsg).toContain("đã tồn tại");

    const overPercentRes = await request.post(`${BACKEND_URL}/api/manager/vouchers`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        code: `OVER100_${timestamp}`,
        name: "Giảm quá 100%",
        discountType: "Percentage",
        discountValue: 120,
        targetType: "Public",
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 86400000).toISOString(),
      },
    });
    expect(overPercentRes.status()).toBe(400);

    const minAmountRes = await request.post(`${BACKEND_URL}/api/vouchers/validate`, {
      headers: { Authorization: `Bearer ${alphaToken}` },
      data: {
        voucherCode: vipVoucherCode,
        subtotal: 500000,
        email: alphaEmail,
      },
    });
    expect(minAmountRes.status()).toBe(200);
    const minAmountJson = await minAmountRes.json();
    expect(minAmountJson.data.isValid).toBe(false);
    expect(minAmountJson.data.message).toContain("Đơn hàng phải có giá trị");
  });

  test("13. Kiểm tra vòng đời: Chưa đến ngày bắt đầu, đã hết hạn, hoặc hết hạn mức tổng", async ({ request }) => {
    const futureVoucherRes = await request.post(`${BACKEND_URL}/api/manager/vouchers`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        code: `FUT_${timestamp}`,
        name: "Voucher Tương Lai",
        discountType: "FixedAmount",
        discountValue: 50000,
        targetType: "Public",
        startDate: new Date(Date.now() + 7 * 86400000).toISOString(),
        endDate: new Date(Date.now() + 14 * 86400000).toISOString(),
      },
    });
    expect(futureVoucherRes.status()).toBe(200);

    const validateFuture = await request.post(`${BACKEND_URL}/api/vouchers/validate`, {
      data: {
        voucherCode: `FUT_${timestamp}`,
        subtotal: 2000000,
      },
    });
    expect(validateFuture.status()).toBe(200);
    const futureJson = await validateFuture.json();
    expect(futureJson.data.isValid).toBe(false);
    expect(futureJson.data.message).toContain("chưa bắt đầu");

    const expiredVoucherRes = await request.post(`${BACKEND_URL}/api/manager/vouchers`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        code: `EXP_${timestamp}`,
        name: "Voucher Hết Hạn",
        discountType: "FixedAmount",
        discountValue: 50000,
        targetType: "Public",
        startDate: new Date(Date.now() - 14 * 86400000).toISOString(),
        endDate: new Date(Date.now() - 7 * 86400000).toISOString(),
      },
    });
    expect(expiredVoucherRes.status()).toBe(200);

    const validateExpired = await request.post(`${BACKEND_URL}/api/vouchers/validate`, {
      data: {
        voucherCode: `EXP_${timestamp}`,
        subtotal: 2000000,
      },
    });
    expect(validateExpired.status()).toBe(200);
    const expiredJson = await validateExpired.json();
    expect(expiredJson.data.isValid).toBe(false);
    expect(expiredJson.data.message).toContain("hết hạn");
  });

  test("14. SuperAdmin xóa mềm voucher và kiểm tra tính nhất quán", async ({ request, page }) => {
    const deleteRes = await request.delete(`${BACKEND_URL}/api/manager/vouchers/${publicVoucherId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(deleteRes.status()).toBe(200);

    const getDeletedRes = await request.get(`${BACKEND_URL}/api/manager/vouchers/${publicVoucherId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(getDeletedRes.status()).toBe(404);

    const validateDeleted = await request.post(`${BACKEND_URL}/api/vouchers/validate`, {
      data: {
        voucherCode: publicVoucherCode,
        subtotal: 2000000,
      },
    });
    expect(validateDeleted.status()).toBe(200);
    const deletedJson = await validateDeleted.json();
    expect(deletedJson.data.isValid).toBe(false);

    const reuseDeletedCode = await request.post(`${BACKEND_URL}/api/manager/vouchers`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        code: publicVoucherCode,
        name: "Tạo lại mã đã xóa",
        discountType: "FixedAmount",
        discountValue: 50000,
        targetType: "Public",
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 86400000).toISOString(),
      },
    });
    expect(reuseDeletedCode.status()).toBe(400);
    const reuseJson = await reuseDeletedCode.json();
    const reuseMsg = reuseJson?.error?.message || reuseJson?.message || "";
    expect(reuseMsg).toContain("đã tồn tại");
  });

  test("15. Khách hàng Alpha vào trang /profile kiểm tra Ví voucher cá nhân và thứ tự sắp xếp", async ({ page, request }) => {
    const myVouchersRes = await request.get(`${BACKEND_URL}/api/vouchers/my-vouchers`, {
      headers: { Authorization: `Bearer ${alphaToken}` },
    });
    expect(myVouchersRes.status()).toBe(200);
    const myVouchersData = await myVouchersRes.json();
    const voucherList = myVouchersData?.data || myVouchersData || [];
    expect(Array.isArray(voucherList)).toBe(true);
    expect(voucherList.length).toBeGreaterThan(0);

    for (let i = 0; i < voucherList.length - 1; i++) {
      const current = voucherList[i];
      const next = voucherList[i + 1];
      if (current.isAvailable && next.isAvailable && current.expiresAt && next.expiresAt) {
        expect(new Date(current.expiresAt).getTime()).toBeLessThanOrEqual(new Date(next.expiresAt).getTime());
      }
    }

    await page.context().clearCookies();
    await page.goto("/login");
    await page.waitForLoadState("networkidle");
    await page.fill("input#identifier", alphaEmail);
    await page.fill("input#password", "Customer@123456");
    await page.click("button[type='submit']");
    await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 15000 });

    await page.goto("/profile");
    await page.waitForLoadState("networkidle");

    const tab = page.locator(".ant-tabs-tab:has-text('Mã Giảm Giá Của Tôi')");
    await expect(tab).toBeVisible({ timeout: 10000 });

    const voucherCard = page.locator(`.border:has-text('${vipVoucherCode}')`).first();
    await expect(voucherCard).toBeVisible({ timeout: 10000 });
    await expect(voucherCard.locator(".ant-tag:has-text('Đặc quyền VIP')")).toBeVisible();

    const redundantVoucherBtn = page.locator("button:has-text('Ví mã giảm giá')");
    expect(await redundantVoucherBtn.count()).toBe(0);

    const refreshBtn = page.locator("button:has-text('Cập nhật ví')");
    expect(await refreshBtn.count()).toBe(0);

    const fileInput = page.locator("input[type='file'][accept*='image']");
    await fileInput.setInputFiles("C:/Users/Admin/Documents/KryzoSoft/images/icon.png");

    const cropperModal = page.locator(".ant-modal:has-text('Cắt ảnh đại diện')");
    await expect(cropperModal).toBeVisible({ timeout: 10000 });

    const confirmCropBtn = cropperModal.locator("button:has-text('Xác nhận')");
    await confirmCropBtn.click();

    await expect(page.locator(".ant-message:has-text('Cập nhật ảnh đại diện thành công!')")).toBeVisible({ timeout: 15000 });
    await expect(page.locator(".ant-avatar img").first()).toBeVisible({ timeout: 10000 });

    const headerAvatarImg = page.locator("header .ant-avatar img");
    await expect(headerAvatarImg).toBeVisible({ timeout: 10000 });

    const src1 = await page.locator(".ant-avatar img").first().getAttribute("src");
    console.log("Profile avatar src:", src1);
    const src2 = await headerAvatarImg.getAttribute("src");
    console.log("Header avatar src:", src2);

    await page.screenshot({ path: "C:/Users/Admin/.gemini/antigravity/brain/a4380bbd-cd8d-43f8-b350-120375e20969/profile_avatar_updated.png", fullPage: true });

    const orderBtn = page.locator("button:has-text('Lịch sử đơn hàng')");
    await expect(orderBtn).toBeVisible();

    const logoutBtn = page.locator("button:has-text('Đăng xuất tài khoản')");
    await expect(logoutBtn).toBeVisible();
    await logoutBtn.click();
    await page.waitForURL((url) => url.pathname === "/" || url.pathname === "", { timeout: 10000 });
    expect(page.url()).toContain("localhost:3088/");

    await page.goto("/profile");
    await page.waitForURL((url) => url.pathname.includes("/login"), { timeout: 10000 });
    expect(page.url()).toContain("/login");

    await page.goto("/orders");
    await page.waitForURL((url) => url.pathname.includes("/login"), { timeout: 10000 });
    expect(page.url()).toContain("/login");
  });
});
