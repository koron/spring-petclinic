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
});
