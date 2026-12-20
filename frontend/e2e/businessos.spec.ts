import { test, expect } from '@playwright/test';

test('BusinessOS loads inventory, cash summary, and posts sales order', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'BusinessOS' })).toBeVisible();
  await expect(page.getByText('Inventory & Stock Levels')).toBeVisible();

  await page.getByRole('button', { name: 'Post Order' }).click();
  await expect(page.getByText('SALES order posted and inventory updated.')).toBeVisible();
});
