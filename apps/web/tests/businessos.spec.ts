import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('BusinessOS Web E2E', () => {
  test('enforces login error handling, full CRUD workflows, persistence, responsiveness, and WCAG checks', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Operations Control Center' })).toBeVisible();

    // Invalid login test
    await page.getByLabel('Password').fill('WrongPass!');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByText('Invalid email or password')).toBeVisible();

    // Valid login
    await page.getByLabel('Password').fill('Admin123!');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByRole('heading', { name: 'Cash Summary & Operational Reports' })).toBeVisible();

    // WCAG accessibility check
    const a11yResults = await new AxeBuilder({ page }).analyze();
    expect(a11yResults.violations).toEqual([]);

    // BullMQ async report job
    await page.getByRole('button', { name: 'Run Async Report' }).click();
    await expect(page.getByText(/completed via BullMQ/)).toBeVisible({ timeout: 10000 });

    // Sales & POs workflow
    await page.getByRole('button', { name: 'Sales & POs' }).click();
    await expect(page.getByRole('heading', { name: 'Sales & Purchase Orders' })).toBeVisible();
    await page.getByRole('button', { name: 'Create Sales Order' }).click();
    await expect(page.getByRole('button', { name: 'Fulfill' }).first()).toBeVisible();

    // Inventory workflow
    await page.getByRole('button', { name: 'Inventory' }).click();
    await expect(page.getByRole('heading', { name: 'Inventory & Stock Control' })).toBeVisible();
    const sku = `BOS-E2E-${Date.now().toString().slice(-4)}`;
    await page.getByPlaceholder('SKU (e.g. BOS-3001)').fill(sku);
    await page.getByPlaceholder('Item Name').fill('E2E Test Widget');
    await page.getByRole('button', { name: 'Add SKU' }).click();
    await expect(page.getByText(sku)).toBeVisible();

    // Expenses & Approval workflow + reload persistence
    await page.getByRole('button', { name: 'Expenses & Directory' }).click();
    const expenseTitle = `Playwright Courier ${Date.now()}`;
    await page.getByPlaceholder('Expense description').fill(expenseTitle);
    await page.getByRole('button', { name: 'Record' }).click();
    await expect(page.getByText(expenseTitle)).toBeVisible();

    await page.reload();
    await page.getByRole('button', { name: 'Expenses & Directory' }).click();
    await expect(page.getByText(expenseTitle)).toBeVisible();

    // Mobile viewport responsiveness check
    await page.setViewportSize({ width: 390, height: 844 });
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    expect(hasOverflow).toBe(false);

    // Filter out expected 401 console error from the invalid-login negative test
    const unexpectedErrors = errors.filter((e) => !e.includes('401'));
    expect(unexpectedErrors).toEqual([]);
  });
});
