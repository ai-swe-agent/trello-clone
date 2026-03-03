import { test, expect } from '@playwright/test';

test.describe('Persistence', () => {
  test('data persists after page reload', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByText(/add another list/i).click();
    await page.fill('[placeholder*="list"]', 'Persistent List');
    await page.keyboard.press('Enter');

    await page.click('text=Add a card');
    await page.fill('[placeholder*="card"]', 'Persistent Card');
    await page.keyboard.press('Enter');

    await page.reload();

    await expect(page.getByText('Persistent List')).toBeVisible();
    await expect(page.getByText('Persistent Card')).toBeVisible();
  });
});
