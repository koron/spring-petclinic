import { test, expect } from '@playwright/test';

test.describe('Error Handling', () => {
  test('/oups shows error page with server error message', async ({ page }) => {
    await page.goto('/oups');
    await expect(page.getByRole('heading', { name: 'Something happened...' })).toBeVisible();
    await expect(page.getByText('internal server error', { exact: false })).toBeVisible();
  });

  test('non-existent URL shows 404 page', async ({ page }) => {
    const response = await page.goto('/nonexistent-route');
    expect(response!.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Something happened...' })).toBeVisible();
    await expect(page.getByText('not found', { exact: false })).toBeVisible();
  });

  test('error page shows exception message', async ({ page }) => {
    await page.goto('/oups');
    await expect(page.locator('p').last()).toBeVisible();
    const text = await page.locator('p').last().textContent();
    expect(text!.length).toBeGreaterThan(0);
  });

  test('non-existent owner ID shows error page', async ({ page }) => {
    const response = await page.goto('/owners/99999');
    expect(response!.status()).toBe(500);
    await expect(page.getByRole('heading', { name: 'Something happened...' })).toBeVisible();
    await expect(page.getByText('internal server error', { exact: false })).toBeVisible();
  });

  test('non-existent pet ID for valid owner shows error page', async ({ page }) => {
    const response = await page.goto('/owners/1/pets/99999/edit');
    expect(response!.status()).toBe(500);
    await expect(page.getByRole('heading', { name: 'Something happened...' })).toBeVisible();
    await expect(page.getByText('internal server error', { exact: false })).toBeVisible();
  });
});
