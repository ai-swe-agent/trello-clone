import { test, expect } from '@playwright/test';

test.describe('Drag and Drop', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByText(/add another list/i).click();
    await page.fill('[placeholder*="list"]', 'List A');
    await page.keyboard.press('Enter');

    await page.getByText(/add another list/i).click();
    await page.fill('[placeholder*="list"]', 'List B');
    await page.keyboard.press('Enter');

    await page
      .locator('[data-testid="list"]')
      .first()
      .getByText('Add a card')
      .click();
    await page.fill('[placeholder*="card"]', 'Draggable Card');
    await page.keyboard.press('Enter');
  });

  test('user can drag card between lists', async ({ page }) => {
    const card = page.locator('[data-testid="card"]').first();
    const targetList = page.locator('[data-testid="list"]').nth(1);

    const sourceListCards = await page
      .locator('[data-testid="list"]')
      .first()
      .locator('[data-testid="card"]')
      .count();
    expect(sourceListCards).toBe(1);

    await card.dragTo(targetList);

    await expect(
      page
        .locator('[data-testid="list"]')
        .first()
        .locator('[data-testid="card"]')
    ).toHaveCount(0);
    await expect(
      page.locator('[data-testid="list"]').nth(1).locator('[data-testid="card"]')
    ).toHaveCount(1);
  });
});
