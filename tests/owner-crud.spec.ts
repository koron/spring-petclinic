import { test, expect } from '@playwright/test';
import { createOwner, uniqueSuffix } from './helpers';

test.describe('Owner CRUD', () => {
  const uid = uniqueSuffix();

  test('create owner with valid data redirects to detail with success message', async ({ page }) => {
    const firstName = 'John';
    const lastName = `Doe${uid}`;
    await createOwner(page, {
      firstName,
      lastName,
      address: '123 Main St',
      city: 'Springfield',
      telephone: '1234567890',
    });
    await expect(page.locator('#success-message')).toBeVisible();
    await expect(page.locator('table.table-striped').first()).toContainText(`${firstName} ${lastName}`);
    await expect(page.locator('table.table-striped').first()).toContainText('123 Main St');
    await expect(page.locator('table.table-striped').first()).toContainText('Springfield');
    await expect(page.locator('table.table-striped').first()).toContainText('1234567890');
  });

  test('create owner with empty fields shows validation errors', async ({ page }) => {
    await page.goto('/owners/new');
    await page.click('button[type="submit"]');
    await expect(page.locator('.has-error')).toHaveCount(5);
  });

  test('create owner with invalid telephone shows validation error', async ({ page }) => {
    await page.goto('/owners/new');
    await page.fill('#firstName', 'Test');
    await page.fill('#lastName', `User${uniqueSuffix()}`);
    await page.fill('#address', '123 St');
    await page.fill('#city', 'City');
    await page.fill('#telephone', 'invalid-phone');
    await page.click('button[type="submit"]');
    await expect(page.locator('.has-error')).toBeVisible();
  });

  test('edit owner updates fields and shows success message', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Edit',
      lastName: `Test${suffix}`,
      address: 'Old Address',
      city: 'Old City',
      telephone: '1111111111',
    });
    await page.click('a:has-text("Edit Owner")');
    await expect(page.locator('h2')).toHaveText('Owner');

    await page.fill('#address', 'New Address');
    await page.fill('#city', 'New City');
    await page.click('button[type="submit"]');
    await page.waitForSelector('#success-message');
    await expect(page.locator('table.table-striped').first()).toContainText('New Address');
    await expect(page.locator('table.table-striped').first()).toContainText('New City');
  });
});
