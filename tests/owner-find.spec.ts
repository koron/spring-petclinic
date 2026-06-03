import { test, expect } from '@playwright/test';

test.describe('Owner Find', () => {
  test('find owners page shows search form and add owner button', async ({ page }) => {
    await page.goto('/owners/find');
    await expect(page.locator('h2')).toHaveText('Find Owners');
    await expect(page.locator('#search-owner-form')).toBeVisible();
    await expect(page.locator('input[name="lastName"]')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Find Owner' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Add Owner' })).toBeVisible();
  });

  test('empty search returns all owners with pagination', async ({ page }) => {
    await page.goto('/owners/find');
    await page.getByRole('button', { name: 'Find Owner' }).click();
    await expect(page.locator('h2')).toHaveText('Owners');
    const rows = page.locator('#owners tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(5);
  });

  test('partial last name match returns matching owners', async ({ page }) => {
    await page.goto('/owners/find');
    await page.fill('input[name="lastName"]', 'Davis');
    await page.getByRole('button', { name: 'Find Owner' }).click();
    await expect(page.locator('h2')).toHaveText('Owners');
    const rows = page.locator('#owners tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThanOrEqual(2);
  });

  test('exact last name match with single result redirects to detail', async ({ page }) => {
    await page.goto('/owners/find');
    await page.fill('input[name="lastName"]', 'Franklin');
    await page.getByRole('button', { name: 'Find Owner' }).click();
    await expect(page.getByRole('heading', { name: 'Owner Information' })).toBeVisible();
    await expect(page.locator('table.table-striped').first()).toContainText('George Franklin');
  });

  test('non-matching last name shows not found message', async ({ page }) => {
    await page.goto('/owners/find');
    await page.fill('input[name="lastName"]', 'NonExistentNameXYZ');
    await page.getByRole('button', { name: 'Find Owner' }).click();
    await expect(page.locator('h2')).toHaveText('Find Owners');
    await expect(page.locator('#search-owner-form')).toBeVisible();
    const rows = page.locator('#owners');
    await expect(rows).toBeHidden();
  });

  test('clicking owner name navigates to owner detail', async ({ page }) => {
    await page.goto('/owners/find');
    await page.getByRole('button', { name: 'Find Owner' }).click();
    const firstOwnerLink = page.locator('#owners tbody tr a').first();
    const ownerName = await firstOwnerLink.textContent();
    await firstOwnerLink.click();
    await expect(page.getByRole('heading', { name: 'Owner Information' })).toBeVisible();
    await expect(page.locator('table.table-striped').first()).toContainText(ownerName!);
  });

  test('add owner link navigates to create form', async ({ page }) => {
    await page.goto('/owners/find');
    await page.getByRole('link', { name: 'Add Owner' }).click();
    await expect(page.locator('h2')).toHaveText('Owner');
    await expect(page.locator('#add-owner-form')).toBeVisible();
  });

  test('pagination controls are shown when more than 5 owners', async ({ page }) => {
    await page.goto('/owners/find');
    await page.getByRole('button', { name: 'Find Owner' }).click();
    await expect(page.locator('text=pages')).toBeVisible();
    await expect(page.locator('.fa-fast-forward')).toBeVisible();
  });
});
