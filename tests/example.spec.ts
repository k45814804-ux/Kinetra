import { test, expect } from '@playwright/test';

test('open app', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/localhost:5173/);
});