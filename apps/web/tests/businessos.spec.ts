import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('BusinessOS Web E2E', () => {
  test('signs in, navigates tabs, records an expense, and passes WCAG checks', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Operations Control Center' })).toBeVisible();

    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByRole('heading', { name: 'Cash Summary & Operational Reports' })).toBeVisible();

    const a11yResults = await new AxeBuilder({ page }).analyze();
    expect(a11yResults.violations).toEqual([]);

    await page.getByRole('button', { name: 'Sales & POs' }).click();
    await expect(page.getByRole('heading', { name: 'Sales & Purchase Orders' })).toBeVisible();

    await page.getByRole('button', { name: 'Inventory' }).click();
    await expect(page.getByRole('heading', { name: 'Inventory & Stock Control' })).toBeVisible();

    await page.getByRole('button', { name: 'Expenses & Directory' }).click();
    const expenseTitle = `Playwright Courier ${Date.now()}`;
    await page.getByPlaceholder('Expense description').fill(expenseTitle);
    await page.getByRole('button', { name: 'Record' }).click();
    await expect(page.getByText(expenseTitle)).toBeVisible();
  });
});
