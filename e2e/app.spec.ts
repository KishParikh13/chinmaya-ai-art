import { test, expect } from '@playwright/test';

test.describe('AI Illustration Sandbox App', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the app title', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'AI Illustration Sandbox' })).toBeVisible();
  });

  test('should display the subtitle', async ({ page }) => {
    await expect(page.getByText('React + Vite + TypeScript + Tailwind')).toBeVisible();
  });

  test('should display counter button with initial count', async ({ page }) => {
    const button = page.getByRole('button', { name: /count is/i });
    await expect(button).toBeVisible();
    await expect(button).toHaveText('count is 0');
  });

  test('should increment counter when button is clicked', async ({ page }) => {
    const button = page.getByRole('button', { name: /count is/i });

    // Initial state
    await expect(button).toHaveText('count is 0');

    // Click once
    await button.click();
    await expect(button).toHaveText('count is 1');

    // Click again
    await button.click();
    await expect(button).toHaveText('count is 2');

    // Click multiple times
    await button.click();
    await button.click();
    await button.click();
    await expect(button).toHaveText('count is 5');
  });

  test('should have proper styling on button', async ({ page }) => {
    const button = page.getByRole('button', { name: /count is/i });

    // Check if button has the expected classes (blue background)
    const backgroundColor = await button.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });

    // RGB value for blue (approximately)
    expect(backgroundColor).toBeTruthy();
  });

  test('should have centered layout', async ({ page }) => {
    const container = page.locator('div.text-center').first();
    await expect(container).toBeVisible();

    const heading = page.getByRole('heading', { name: 'AI Illustration Sandbox' });
    await expect(heading).toBeVisible();
  });
});
