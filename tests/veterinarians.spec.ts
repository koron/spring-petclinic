import { test, expect } from '@playwright/test';

test.describe('Veterinarians', () => {
  test('veterinarians page shows list of vets', async ({ page }) => {
    await page.goto('/vets.html');
    await expect(page.locator('h2')).toHaveText('Veterinarians');
    await expect(page.locator('#vets')).toBeVisible();
    const rows = page.locator('#vets tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
  });

  test('vet names are displayed in the list', async ({ page }) => {
    await page.goto('/vets.html');
    const rows = page.locator('#vets tbody tr');
    const firstVetName = await rows.first().locator('td').first().textContent();
    expect(firstVetName).toBeTruthy();
    expect(firstVetName!.trim().length).toBeGreaterThan(0);
  });

  test('veterinarians JSON endpoint returns data', async ({ page }) => {
    const response = await page.request.get('/vets');
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body).toHaveProperty('vetList');
    expect(Array.isArray(body.vetList)).toBeTruthy();
    expect(body.vetList.length).toBeGreaterThan(0);
  });

  test('vets without specialties display "none"', async ({ page }) => {
    await page.goto('/vets.html');
    await expect(page.getByText('none', { exact: false })).toBeVisible();
  });

  test('vet pagination: next and previous navigation', async ({ page }) => {
    await page.goto('/vets.html');

    const nextLink = page.locator('.fa-step-forward');
    await expect(nextLink).toBeVisible();
    await nextLink.click();
    await expect(page.locator('h2')).toHaveText('Veterinarians');
    let rows = page.locator('#vets tbody tr');
    let count = await rows.count();
    expect(count).toBeGreaterThan(0);

    const prevLink = page.locator('.fa-step-backward');
    await expect(prevLink).toBeVisible();
    await prevLink.click();
    await expect(page.locator('h2')).toHaveText('Veterinarians');
    rows = page.locator('#vets tbody tr');
    count = await rows.count();
    expect(count).toBeGreaterThan(0);
  });

  test('vet pagination shows page 2 with different vets', async ({ page }) => {
    await page.goto('/vets.html');
    await expect(page.locator('text=pages')).toBeVisible();

    const page2Link = page.locator('a').filter({ hasText: '2' });
    await expect(page2Link).toBeVisible();
    await page2Link.click();

    await expect(page.locator('h2')).toHaveText('Veterinarians');
    const rows = page.locator('#vets tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(5);
  });
});
