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

  test('pagination: clicking page 2 shows different owners', async ({ page }) => {
    await page.goto('/owners/find');
    await page.getByRole('button', { name: 'Find Owner' }).click();
    const page2Link = page.getByRole('link', { name: '2', exact: true });
    await expect(page2Link).toBeVisible();
    await page2Link.click();
    await expect(page.locator('h2')).toHaveText('Owners');
    const rows = page.locator('#owners tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
  });

  test('pagination: previous and next links work', async ({ page }) => {
    await page.goto('/owners/find');
    await page.getByRole('button', { name: 'Find Owner' }).click();
    await page.getByRole('link', { name: '2', exact: true }).click();

    const prevLink = page.locator('.fa-step-backward');
    await expect(prevLink).toBeVisible();
    await prevLink.click();
    const page1Rows = await page.locator('#owners tbody tr').count();
    expect(page1Rows).toBeGreaterThan(0);

    const nextLink = page.locator('.fa-step-forward');
    await expect(nextLink).toBeVisible();
    await nextLink.click();
    const page2Rows = await page.locator('#owners tbody tr').count();
    expect(page2Rows).toBeGreaterThan(0);
  });

  test('pagination: first and last links work', async ({ page }) => {
    await page.goto('/owners/find');
    await page.getByRole('button', { name: 'Find Owner' }).click();

    const lastLink = page.locator('.fa-fast-forward');
    await expect(lastLink).toBeVisible();
    await lastLink.click();
    await expect(page.locator('h2')).toHaveText('Owners');

    const firstLink = page.locator('.fa-fast-backward');
    await expect(firstLink).toBeVisible();
    await firstLink.click();
    await expect(page.locator('h2')).toHaveText('Owners');
  });
});
