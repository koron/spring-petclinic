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

  test('success message auto-hides after 3 seconds', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Auto',
      lastName: `Hide${suffix}`,
      address: '555 Timer St',
      city: 'Timeout',
      telephone: '5555555555',
    });
    await expect(page.locator('#success-message')).toBeVisible();
    await page.waitForTimeout(3500);
    await expect(page.locator('#success-message')).toBeHidden();
  });

  test('create owner with 9-digit telephone shows validation error', async ({ page }) => {
    await page.goto('/owners/new');
    await page.fill('#firstName', 'Nine');
    await page.fill('#lastName', `Digits${uniqueSuffix()}`);
    await page.fill('#address', '999 Short Ln');
    await page.fill('#city', 'Nineville');
    await page.fill('#telephone', '123456789');
    await page.click('button[type="submit"]');
    await expect(page.locator('.has-error')).toBeVisible();
  });

  test('create owner with 11-digit telephone shows validation error', async ({ page }) => {
    await page.goto('/owners/new');
    await page.fill('#firstName', 'Eleven');
    await page.fill('#lastName', `Digits${uniqueSuffix()}`);
    await page.fill('#address', '111 Long Rd');
    await page.fill('#city', 'Elevtown');
    await page.fill('#telephone', '12345678901');
    await page.click('button[type="submit"]');
    await expect(page.locator('.has-error')).toBeVisible();
  });

  test('create owner with name exceeding max length shows validation error', async ({ page }) => {
    await page.goto('/owners/new');
    await page.fill('#firstName', 'A'.repeat(31));
    await page.fill('#lastName', `MaxLen${uniqueSuffix()}`);
    await page.fill('#address', '123 Max St');
    await page.fill('#city', 'Maxville');
    await page.fill('#telephone', '1234567890');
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
