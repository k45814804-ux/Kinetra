import { test, expect } from "@playwright/test";

test("login as doctor works", async ({ page }) => {
  await page.goto("/auth");

  const emailInput = page.locator('input[type="email"]').first();
  const passwordInput = page.locator('input[type="password"]').first();
  const loginButton = page.getByRole("button", { name: "Login" }).last();

  // 🔥 ايميل الدكتور
  await emailInput.fill("lzkfknfzlvpfl@gmail.com");

  // ⚠️ حط كلمة السر الصح
  await passwordInput.fill("PUT_PASSWORD_HERE");

  await loginButton.click();

  await page.waitForLoadState("networkidle");

  // ❗ أهم نقطة: تحقق أنه طلع من auth
  await expect(page).not.toHaveURL(/auth/);

  // 🔥 حسب مشروعك (اختر واحد):
  await expect(page).toHaveURL(/doctor|dashboard/);
});