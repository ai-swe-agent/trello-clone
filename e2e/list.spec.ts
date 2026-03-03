import { test, expect } from '@playwright/test';

test.describe('List Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('user can create a new list', async ({ page }) => {
    await expect(page.getByText(/add another list/i)).toBeVisible();

    await page.getByText(/add another list/i).click();
    await page.fill('[placeholder*="list"]', 'Backlog');
    await page.keyboard.press('Enter');

    await expect(page.getByText('Backlog')).toBeVisible();
  });

  test('user can delete a list', async ({ page }) => {
    await page.getByText(/add another list/i).click();
    await page.fill('[placeholder*="list"]', 'To Delete');
    await page.keyboard.press('Enter');

    await page.hover('[data-testid="list-header"]');
    await page.click('[data-testid="delete-list-btn"]');

    await expect(page.getByText('To Delete')).not.toBeVisible();
  });
});
