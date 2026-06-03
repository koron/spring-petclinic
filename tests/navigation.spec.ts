import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('nav bar links are visible on home page', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Find owners' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Veterinarians' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Error' })).toBeVisible();
  });

  test('clicking Home navigates to welcome page', async ({ page }) => {
    await page.goto('/owners/find');
    await page.getByRole('link', { name: 'Home' }).click();
    await expect(page.locator('h2')).toHaveText('Welcome');
  });

  test('clicking Find owners navigates to search form', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Find owners' }).click();
    await expect(page.locator('h2')).toHaveText('Find Owners');
    await expect(page.locator('#search-owner-form')).toBeVisible();
  });

  test('clicking Veterinarians navigates to vets list', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Veterinarians' }).click();
    await expect(page.locator('h2')).toHaveText('Veterinarians');
    await expect(page.locator('#vets')).toBeVisible();
  });

  test('clicking Error navigates to error page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Error' }).click();
    await expect(page.locator('h2')).toHaveText('Something happened...');
  });

  test('home page shows welcome heading and pet image', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h2')).toHaveText('Welcome');
    await expect(page.locator('img.logo')).toBeVisible();
  });

  test('nav links are visible on all pages', async ({ page }) => {
    const pages = ['/', '/owners/find', '/vets.html'];
    for (const url of pages) {
      await page.goto(url);
      await expect(page.getByRole('link', { name: 'Home' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Find owners' })).toBeVisible();
    }
  });

  test('active nav link is highlighted on home page', async ({ page }) => {
    await page.goto('/');
    const activeLink = page.getByRole('link', { name: 'Home' });
    await expect(activeLink).toHaveClass(/active/);
  });

  test('active nav link is highlighted on veterinarians page', async ({ page }) => {
    await page.goto('/vets.html');
    const activeLink = page.getByRole('link', { name: 'Veterinarians' });
    await expect(activeLink).toHaveClass(/active/);
  });

  test('active nav link is highlighted on find owners page', async ({ page }) => {
    await page.goto('/owners/find');
    const activeLink = page.getByRole('link', { name: 'Find owners' });
    await expect(activeLink).toHaveClass(/active/);
  });

});
