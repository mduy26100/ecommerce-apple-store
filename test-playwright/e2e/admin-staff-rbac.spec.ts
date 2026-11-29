import { test, expect } from "@playwright/test";

test.describe.serial("Admin - Phân Quyền Nhân Viên & Quản Lý Tài Khoản (Staff RBAC Flow)", () => {
  let createdStaffEmail = "";
  let createdStaffUserName = "";
  let createdStaffFullName = "";
  let createdStaffId = 0;
  const staffPassword = "Staff@123456";
  const newStaffPassword = "NewStaff@654321";

  test.beforeAll(() => {
    const timestamp = Date.now();
    createdStaffEmail = `staff_test_${timestamp}@apple-store.com`;
    createdStaffUserName = `staff_test_${timestamp}`;
    createdStaffFullName = `Nhân Viên Test ${timestamp}`;
  });

  test("1. SuperAdmin đăng nhập và truy cập trang Quản lý nhân viên", async ({ page }) => {
    await page.goto("/admin/auth/login");
    await page.waitForLoadState("networkidle");

    await page.fill("input#identifier, input[name='identifier']", "admin@apple-store.com");
    await page.fill("input#password, input[name='password']", "Admin@123456");
    await page.click("form button[type='submit'], form button:has-text('Đăng nhập')");

    await page.waitForURL((url) => url.pathname.includes("/admin/dashboard"), { timeout: 15000 });

    const staffMenuItem = page.locator(".ant-layout-sider .ant-menu-item:has-text('Quản lý nhân viên')");
    await expect(staffMenuItem).toBeVisible();

    const userMenuItem = page.locator(".ant-layout-sider .ant-menu-item:has-text('Quản lý người dùng')");
    await expect(userMenuItem).toBeVisible();

    await staffMenuItem.click();
    await page.waitForURL((url) => url.pathname.includes("/admin/staffs"));
    await expect(page.locator("h1, h2, .ant-page-header-heading-title").first()).toContainText(/Quản Lý Nhân Viên/i);
  });

  test("2. SuperAdmin cấp tài khoản nhân viên mới thành công", async ({ page }) => {
    await page.goto("/admin/auth/login");
    await page.waitForLoadState("networkidle");
    if (page.url().includes("/admin/auth/login")) {
      await page.fill("input#identifier, input[name='identifier']", "admin@apple-store.com");
      await page.fill("input#password, input[name='password']", "Admin@123456");
      await page.click("form button[type='submit'], form button:has-text('Đăng nhập')");
      await page.waitForURL((url) => url.pathname.includes("/admin/dashboard"));
    }

    await page.goto("/admin/staffs");
    await page.waitForLoadState("networkidle");

    await page.click("button:has-text('Cấp tài khoản nhân viên')");
    const modal = page.locator(".ant-modal:has-text('Cấp Tài Khoản Nhân Viên Mới')");
    await expect(modal).toBeVisible();

    await page.fill("input#createStaffFullName", createdStaffFullName);
    await page.fill("input#createStaffEmail", createdStaffEmail);
    await page.fill("input#createStaffUserName", createdStaffUserName);
    await page.fill("input#createStaffPhoneNumber", "0912345678");
    await page.fill("input#createStaffPassword", staffPassword);
    await page.fill("input#createStaffConfirmPassword", staffPassword);

    const [response] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/manager/staffs") &&
          res.request().method() === "POST",
        { timeout: 15000 },
      ),
      modal.locator(".ant-modal-footer button:has-text('Tạo tài khoản')").click(),
    ]);
    expect(response.status()).toBe(200);

    const resJson = await response.json();
    if (resJson?.data?.id) {
      createdStaffId = resJson.data.id;
    }

    await expect(modal).not.toBeVisible({ timeout: 10000 });
    await expect(page.locator(".ant-message-success").first()).toBeVisible({ timeout: 10000 });

    await page.fill("input#staffSearchInput", createdStaffEmail);
    await page.press("input#staffSearchInput", "Enter");
    await page.waitForLoadState("networkidle");

    const createdRow = page.locator(`.ant-table-row:has-text('${createdStaffEmail}')`);
    await expect(createdRow).toBeVisible({ timeout: 10000 });
  });

  test("3. Khóa, mở khóa và đặt lại mật khẩu cho nhân viên vừa tạo", async ({ page }) => {
    await page.goto("/admin/auth/login");
    await page.waitForLoadState("networkidle");
    if (page.url().includes("/admin/auth/login")) {
      await page.fill("input#identifier, input[name='identifier']", "admin@apple-store.com");
      await page.fill("input#password, input[name='password']", "Admin@123456");
      await page.click("form button[type='submit'], form button:has-text('Đăng nhập')");
      await page.waitForURL((url) => url.pathname.includes("/admin/dashboard"));
    }

    await page.goto("/admin/staffs");
    await page.waitForLoadState("networkidle");

    await page.fill("input#staffSearchInput", createdStaffEmail);
    await page.press("input#staffSearchInput", "Enter");
    await page.waitForLoadState("networkidle");

    const staffRow = page.locator(`.ant-table-row:has-text('${createdStaffEmail}')`);
    await expect(staffRow).toBeVisible();

    await staffRow.locator("button .anticon-lock").click();
    const lockModal = page.locator(".ant-modal:has-text('Khóa Tài Khoản Nhân Viên')");
    await expect(lockModal).toBeVisible();

    const [lockResponse] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/lock") &&
          res.request().method() === "POST",
        { timeout: 15000 },
      ),
      lockModal.locator(".ant-modal-footer button:has-text('Xác nhận khóa')").click(),
    ]);
    expect(lockResponse.status()).toBe(200);
    await expect(lockModal).not.toBeVisible({ timeout: 10000 });

    await page.waitForLoadState("networkidle");
    await expect(staffRow.locator(".ant-tag:has-text('Đã khóa')")).toBeVisible({ timeout: 10000 });

    await staffRow.locator("button .anticon-unlock").click();
    const popconfirm = page.locator(".ant-popconfirm:visible, .ant-popover:visible");
    await expect(popconfirm).toBeVisible();

    const [unlockResponse] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/unlock") &&
          res.request().method() === "POST",
        { timeout: 15000 },
      ),
      popconfirm.locator("button:has-text('Mở khóa')").click(),
    ]);
    expect(unlockResponse.status()).toBe(200);

    await page.waitForLoadState("networkidle");
    await expect(staffRow.locator(".ant-tag:has-text('Đang hoạt động')")).toBeVisible({ timeout: 10000 });

    await staffRow.locator("button .anticon-key").click();
    const resetModal = page.locator(".ant-modal:has-text('Đặt Lại Mật Khẩu Nhân Viên')");
    await expect(resetModal).toBeVisible();

    await resetModal.locator("input#resetStaffNewPassword").fill(newStaffPassword);
    await resetModal.locator("input#resetStaffConfirmPassword").fill(newStaffPassword);

    const [resetResponse] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/reset-password") &&
          res.request().method() === "POST",
        { timeout: 15000 },
      ),
      resetModal.locator(".ant-modal-footer button:has-text('Cập nhật mật khẩu')").click(),
    ]);
    expect(resetResponse.status()).toBe(200);
    await expect(resetModal).not.toBeVisible({ timeout: 10000 });
  });

  test("4. Nhân viên (Staff) đăng nhập vào Dashboard và phân quyền Sidebar", async ({ page }) => {
    await page.goto("/admin/auth/login");
    await page.waitForLoadState("networkidle");

    await page.fill("input#identifier, input[name='identifier']", createdStaffEmail);
    await page.fill("input#password, input[name='password']", newStaffPassword);
    await page.click("form button[type='submit'], form button:has-text('Đăng nhập')");

    await page.waitForURL((url) => url.pathname.includes("/admin/dashboard"), { timeout: 15000 });

    const staffMenu = page.locator(".ant-layout-sider .ant-menu-item:has-text('Quản lý nhân viên')");
    await expect(staffMenu).toHaveCount(0);

    const userMenu = page.locator(".ant-layout-sider .ant-menu-item:has-text('Quản lý người dùng')");
    await expect(userMenu).toHaveCount(0);

    const orderMenu = page.locator(".ant-layout-sider .ant-menu-item:has-text('Đơn hàng')");
    await expect(orderMenu).toBeVisible();

    const catalogMenu = page.locator(".ant-layout-sider .ant-menu-submenu-title:has-text('Quản lý sản phẩm')");
    await expect(catalogMenu).toBeVisible();
  });

  test("5. Nhân viên (Staff) thao tác xem Đơn hàng và Sản phẩm bình thường", async ({ page }) => {
    await page.goto("/admin/auth/login");
    await page.waitForLoadState("networkidle");
    if (page.url().includes("/admin/auth/login")) {
      await page.fill("input#identifier, input[name='identifier']", createdStaffEmail);
      await page.fill("input#password, input[name='password']", newStaffPassword);
      await page.click("form button[type='submit'], form button:has-text('Đăng nhập')");
      await page.waitForURL((url) => url.pathname.includes("/admin/dashboard"));
    }

    await page.goto("/admin/orders");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1, h2, .ant-page-header-heading-title").first()).toContainText(/Đơn hàng/i);

    await page.goto("/admin/products");
    await page.waitForLoadState("networkidle");
    await expect(page.locator(".ant-table, .ant-empty, button:has-text('Thêm')").first()).toBeVisible({ timeout: 10000 });
  });

  test("6. Nhân viên (Staff) cố tình vào URL /admin/users hoặc /admin/staffs sẽ bị chặn điều hướng", async ({ page }) => {
    await page.goto("/admin/auth/login");
    await page.waitForLoadState("networkidle");
    if (page.url().includes("/admin/auth/login")) {
      await page.fill("input#identifier, input[name='identifier']", createdStaffEmail);
      await page.fill("input#password, input[name='password']", newStaffPassword);
      await page.click("form button[type='submit'], form button:has-text('Đăng nhập')");
      await page.waitForURL((url) => url.pathname.includes("/admin/dashboard"));
    }

    await page.goto("/admin/users");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/admin/users");
    expect(page.url()).toContain("/admin/dashboard");

    await page.goto("/admin/staffs");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/admin/staffs");
    expect(page.url()).toContain("/admin/dashboard");
  });

  test("7. Token của Nhân viên (Staff) gọi trực tiếp UsersController và StaffsController bị 403 Forbidden", async ({ request }) => {
    const staffLoginRes = await request.post("http://localhost:8088/api/auth/login", {
      data: {
        identifier: createdStaffEmail,
        password: newStaffPassword,
      },
    });
    expect(staffLoginRes.status()).toBe(200);
    const staffLoginData = await staffLoginRes.json();
    const staffToken = staffLoginData?.data?.accessToken;
    expect(staffToken).toBeTruthy();

    const usersApiResponse = await request.get("http://localhost:8088/api/manager/users", {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    expect(usersApiResponse.status()).toBe(403);

    const staffsApiResponse = await request.get("http://localhost:8088/api/manager/staffs", {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    expect(staffsApiResponse.status()).toBe(403);
  });

  test("8. Kiểm tra ranh giới đối tượng theo ID (Object Boundary)", async ({ request }) => {
    const adminLoginRes = await request.post("http://localhost:8088/api/auth/login", {
      data: {
        identifier: "admin@apple-store.com",
        password: "Admin@123456",
      },
    });
    const adminLoginData = await adminLoginRes.json();
    const adminToken = adminLoginData?.data?.accessToken;

    if (createdStaffId > 0 && adminToken) {
      const getStaffViaUsersEndpoint = await request.get(
        `http://localhost:8088/api/manager/users/${createdStaffId}`,
        {
          headers: { Authorization: `Bearer ${adminToken}` },
        },
      );
      expect(getStaffViaUsersEndpoint.status()).toBe(404);
    }
  });

  test("9. Khách hàng tự đăng ký ngoài Storefront nhận role User và không vào được Admin", async ({ page, request }) => {
    const custTimestamp = Date.now();
    const custEmail = `customer_${custTimestamp}@example.com`;
    const custUserName = `cust_${custTimestamp}`;

    await page.goto("/register");
    await page.waitForLoadState("networkidle");

    await page.fill("input#lastName, input[placeholder*='Nguyễn Văn']", "Nguyễn");
    await page.fill("input#firstName, input[placeholder*='An']", "Khách Hàng");
    await page.fill("input#userName, input[placeholder*='nguyenvanan']", custUserName);
    await page.fill("input#email, input[placeholder*='an.nguyen@example.com']", custEmail);
    await page.fill("input#phoneNumber, input[placeholder*='0912 345 678']", "0901234567");
    await page.fill("input#password, input[name='password']", "Customer@123456");
    await page.fill("input#confirmPassword, input[name='confirmPassword']", "Customer@123456");

    const [registerResponse] = await Promise.all([
      page.waitForResponse((res) => res.url().includes("/auth/register") && res.status() === 200, { timeout: 15000 }),
      page.click("button[type='submit'], button:has-text('Đăng ký tài khoản'), button:has-text('Đăng ký')"),
    ]);
    expect(registerResponse.status()).toBe(200);

    const regData = await registerResponse.json();
    expect(regData?.data?.user?.role).toBe("User");

    await page.goto("/admin/dashboard");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/admin/dashboard");

    await page.goto("/admin/auth/login");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/admin/dashboard");

    const custToken = regData?.data?.accessToken;
    if (custToken) {
      const custApiRes = await request.get("http://localhost:8088/api/manager/categories", {
        headers: { Authorization: `Bearer ${custToken}` },
      });
      expect(custApiRes.status()).toBe(403);
    }
  });
});
