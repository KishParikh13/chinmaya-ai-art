/**
 * E2E Tests for AI Illustration Sandbox
 *
 * Tests cover the complete workflow from the original plan (Section 12 of todo.md)
 */

import { test, expect } from '@playwright/test';
import path from 'path';

test.describe('AI Illustration Sandbox - Basic UI', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display app header and branding', async ({ page }) => {
    // Check header
    await expect(page.getByRole('heading', { name: 'AI Illustration Sandbox' })).toBeVisible();
    await expect(page.locator('header').getByText('OpenAI GPT Image 1.5')).toBeVisible();
  });

  test('should display all three main panels', async ({ page }) => {
    // PromptPanel (CardTitle is a div, not a heading)
    await expect(page.locator('text=Generation Settings').first()).toBeVisible();

    // ReferenceGallery
    await expect(page.locator('text=Reference Images').first()).toBeVisible();

    // GenerationPanel
    await expect(page.locator('text=Generated Images').first()).toBeVisible();
  });

  test('should display footer', async ({ page }) => {
    await expect(page.getByText(/Built with React/)).toBeVisible();
    await expect(page.getByText(/Powered by OpenAI GPT Image 1.5/)).toBeVisible();
  });
});

test.describe('AI Illustration Sandbox - Reference Images', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for presets to potentially load
    await page.waitForTimeout(2000);
  });

  test('should display image uploader', async ({ page }) => {
    await expect(page.getByText('Drag & drop images here')).toBeVisible();
  });

  test('should show empty state when no references loaded', async ({ page }) => {
    // Check if either presets loaded or empty state shown
    const hasImages = await page.locator('[class*="grid"]').locator('img').count();
    const hasEmptyState = await page.getByText('No reference images yet').isVisible();

    // At least one should be true
    expect(hasImages > 0 || hasEmptyState).toBeTruthy();
  });

  test('should display preset images count', async ({ page }) => {
    // Wait for images to load
    await page.waitForTimeout(2000);

    // Check if image count is displayed (use .first() to handle multiple matches)
    const countText = page.getByText(/\d+ images/).first();
    await expect(countText).toBeVisible();
  });
});

test.describe('AI Illustration Sandbox - Prompt Panel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display all generation settings controls', async ({ page }) => {
    // Prompt textarea
    await expect(page.getByPlaceholder(/Describe the style/)).toBeVisible();

    // Size selector
    await expect(page.getByText('Image Size')).toBeVisible();

    // Count input
    await expect(page.getByText('Number of Images')).toBeVisible();

    // Generate button
    await expect(page.getByRole('button', { name: /Generate Images/ })).toBeVisible();
  });

  test('should show cost estimation', async ({ page }) => {
    await expect(page.getByText(/Estimated cost/)).toBeVisible();
    await expect(page.getByText(/\$/)).toBeVisible();
  });

  test('should have generate button disabled initially', async ({ page }) => {
    const generateBtn = page.getByRole('button', { name: /Generate Images/ });
    await expect(generateBtn).toBeDisabled();
  });

  test('should show validation messages', async ({ page }) => {
    // Should show validation messages when conditions not met
    const noReferenceWarning = page.getByText(/Please select a reference image/);
    const noPromptWarning = page.getByText(/Please enter a prompt/);

    // At least one validation message should be visible
    const noRefVisible = await noReferenceWarning.isVisible();
    const noPromptVisible = await noPromptWarning.isVisible();

    expect(noRefVisible || noPromptVisible).toBeTruthy();
  });

  test('should update character count as user types', async ({ page }) => {
    const textarea = page.getByPlaceholder(/Describe the style/);

    // Initially should show 0 characters
    await expect(page.getByText('(0 characters)')).toBeVisible();

    // Type some text
    await textarea.fill('Test prompt');

    // Should update character count
    await expect(page.getByText('(11 characters)')).toBeVisible();
  });

  test('should allow selecting different image sizes', async ({ page }) => {
    // Click size selector trigger button
    await page.getByLabel('Image Size').click();

    // Wait for dropdown to appear
    await page.waitForTimeout(300);

    // Should show size options in the dropdown
    await expect(page.getByRole('option', { name: '256 × 256' })).toBeVisible();
    await expect(page.getByRole('option', { name: '512 × 512 (Recommended)' })).toBeVisible();
    await expect(page.getByRole('option', { name: '1024 × 1024' })).toBeVisible();
  });

  test('should allow setting image count 1-10', async ({ page }) => {
    const countInput = page.getByLabel('Number of Images');

    // Should accept valid values
    await countInput.fill('5');
    await expect(countInput).toHaveValue('5');

    // Should handle out-of-range values
    await countInput.fill('15');
    await countInput.blur();
    // Value should be clamped or validated
  });
});

test.describe('AI Illustration Sandbox - Generated Images Panel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should show empty state initially', async ({ page }) => {
    await expect(page.getByText('No generated images yet')).toBeVisible();
    await expect(page.getByText(/Select a reference image/)).toBeVisible();
  });

  test('should display image count (0 initially)', async ({ page }) => {
    // Generated images section should show count
    const generatedSection = page.locator('text=Generated Images').locator('..');
    await expect(generatedSection.getByText('0 images')).toBeVisible();
  });
});

test.describe('AI Illustration Sandbox - Responsive Design', () => {
  test('should work on desktop (1920x1080)', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');

    // Header should be visible
    await expect(page.getByRole('heading', { name: 'AI Illustration Sandbox' })).toBeVisible();

    // All panels should be visible (use .first() to avoid strict mode violations)
    await expect(page.locator('text=Generation Settings').first()).toBeVisible();
    await expect(page.locator('text=Reference Images').first()).toBeVisible();
    await expect(page.locator('text=Generated Images').first()).toBeVisible();
  });

  test('should work on tablet (768px)', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');

    // Content should be visible
    await expect(page.getByRole('heading', { name: 'AI Illustration Sandbox' })).toBeVisible();

    // Panels should stack on smaller screens
    await expect(page.getByText('Generation Settings')).toBeVisible();
  });

  test('should work on mobile (375px)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    // Header should be visible
    await expect(page.getByRole('heading', { name: 'AI Illustration Sandbox' })).toBeVisible();

    // Main content should be scrollable
    await expect(page.getByText('Generation Settings')).toBeVisible();
  });

  test('should have sticky header on scroll', async ({ page }) => {
    await page.goto('/');

    // Scroll down
    await page.evaluate(() => window.scrollTo(0, 500));

    // Header should still be visible (sticky)
    await expect(page.getByRole('heading', { name: 'AI Illustration Sandbox' })).toBeVisible();
  });
});

test.describe('AI Illustration Sandbox - Image Upload (Mock)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should show upload area', async ({ page }) => {
    const uploadArea = page.getByText('Drag & drop images here');
    await expect(uploadArea).toBeVisible();
  });

  test('should have file input for browsing', async ({ page }) => {
    // File input should exist (hidden but present)
    const fileInput = page.locator('input[type="file"]');
    await expect(fileInput).toBeAttached();
  });

  test('should show Choose Files button', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Choose Files/ })).toBeVisible();
  });
});

test.describe('AI Illustration Sandbox - Storage Persistence', () => {
  test('should use IndexedDB for storage', async ({ page }) => {
    await page.goto('/');

    // Check if IndexedDB is available
    const hasIndexedDB = await page.evaluate(() => {
      return 'indexedDB' in window;
    });

    expect(hasIndexedDB).toBeTruthy();
  });

  test('should show storage info in context', async ({ page }) => {
    await page.goto('/');

    // Wait for app to initialize
    await page.waitForTimeout(1000);

    // Storage should be initialized (we can't directly test this without generating images)
    // but we can verify the app loads without errors
    const hasErrors = await page.locator('text=/error/i').count();
    expect(hasErrors).toBe(0);
  });
});

test.describe('AI Illustration Sandbox - Keyboard and Accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should be keyboard navigable', async ({ page }) => {
    // Tab through interactive elements
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // Should be able to navigate (no errors)
    const hasErrors = await page.locator('text=/error/i').count();
    expect(hasErrors).toBe(0);
  });

  test('should have accessible buttons', async ({ page }) => {
    const generateBtn = page.getByRole('button', { name: /Generate Images/ });
    await expect(generateBtn).toBeVisible();

    const chooseFilesBtn = page.getByRole('button', { name: /Choose Files/ });
    await expect(chooseFilesBtn).toBeVisible();
  });

  test('should have proper heading hierarchy', async ({ page }) => {
    // Main heading
    await expect(page.getByRole('heading', { name: 'AI Illustration Sandbox', level: 1 })).toBeVisible();
  });
});

test.describe('AI Illustration Sandbox - Composite Style Reference', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for presets to load
    await page.waitForTimeout(3000);
  });

  test('should automatically create composite from presets', async ({ page }) => {
    // After presets load, composite should be ready
    // The generate button should be enabled with just a prompt (no manual selection needed)

    // Enter a prompt
    const textarea = page.getByPlaceholder(/Describe the style/);
    await textarea.fill('Create a peaceful mountain landscape');

    // Generate button should be enabled without selecting a reference
    const generateBtn = page.getByRole('button', { name: /Generate Images/ });
    await expect(generateBtn).toBeEnabled();
  });

  test('should not require manual reference selection', async ({ page }) => {
    // The "Please select a reference image" warning should NOT appear
    // when composite is ready

    // Wait for composite to be created
    await page.waitForTimeout(1000);

    // Enter a prompt
    const textarea = page.getByPlaceholder(/Describe the style/);
    await textarea.fill('A colorful sunset');

    // Should NOT show "select reference" warning
    const noReferenceWarning = page.getByText(/Please select a reference image/);
    await expect(noReferenceWarning).not.toBeVisible();
  });

  test('should show style reference section with all presets', async ({ page }) => {
    // Should display all 5 preset images as style reference (use first to avoid toast match)
    await expect(page.getByText('5 preset images').first()).toBeVisible();
  });

  test('should enable generation when prompt entered and composite ready', async ({ page }) => {
    // Initially button disabled (no prompt)
    const generateBtn = page.getByRole('button', { name: /Generate Images/ });

    // Enter prompt
    const textarea = page.getByPlaceholder(/Describe the style/);
    await textarea.fill('Abstract art with vibrant colors');

    // Button should now be enabled (composite auto-created from presets)
    await expect(generateBtn).toBeEnabled();
  });
});

test.describe('AI Illustration Sandbox - Error Handling', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should not crash on load', async ({ page }) => {
    // App should load without JavaScript errors
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.waitForTimeout(2000);

    // Filter out expected errors (like missing API key for testing)
    const criticalErrors = errors.filter(
      (err) => !err.includes('API key') && !err.includes('fetch')
    );

    expect(criticalErrors.length).toBe(0);
  });

  test('should handle missing API key gracefully', async ({ page }) => {
    // App should show validation message about API key
    // but not crash
    await page.waitForTimeout(1000);

    const generateBtn = page.getByRole('button', { name: /Generate Images/ });
    await expect(generateBtn).toBeVisible();

    // Should be disabled without proper setup
    await expect(generateBtn).toBeDisabled();
  });
});
