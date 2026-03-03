import { test, expect } from '@playwright/test';

test.describe('Card Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByText(/add another list/i).click();
    await page.fill('[placeholder*="list"]', 'My List');
    await page.keyboard.press('Enter');
  });

  test('user can add a card to a list', async ({ page }) => {
    await page.click('text=Add a card');
    await page.fill('[placeholder*="card"]', 'New Task');
    await page.keyboard.press('Enter');

    await expect(page.getByText('New Task')).toBeVisible();
  });

  test('user can edit a card title', async ({ page }) => {
    await page.click('text=Add a card');
    await page.fill('[placeholder*="card"]', 'Old Title');
    await page.keyboard.press('Enter');

    await page.click('text=Old Title');
    await page.fill('input[type="text"]', 'New Title');
    await page.keyboard.press('Enter');

    await expect(page.getByText('New Title')).toBeVisible();
  });

  test('user can delete a card', async ({ page }) => {
    await page.click('text=Add a card');
    await page.fill('[placeholder*="card"]', 'To Delete');
    await page.keyboard.press('Enter');

    await page.hover('text=To Delete');
    await page.click('[data-testid="delete-card-btn"]');

    await expect(page.getByText('To Delete')).not.toBeVisible();
  });
});
