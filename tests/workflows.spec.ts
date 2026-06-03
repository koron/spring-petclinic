import { test, expect } from '@playwright/test';
import { createOwner, addPet, addVisit, uniqueSuffix } from './helpers';

test.describe('Workflows', () => {
  const tomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  test('full happy path: create owner, add pet, add visit, edit owner, edit pet', async ({ page }) => {
    const suffix = uniqueSuffix();

    await createOwner(page, {
      firstName: 'Happy',
      lastName: `Path${suffix}`,
      address: '1 Happy St',
      city: 'Joyville',
      telephone: '9999999999',
    });
    const ownerUrl = page.url();
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];
    await expect(page.locator('#success-message')).toBeVisible();

    await addPet(page, ownerId, {
      name: `HappyPet${suffix}`,
      birthDate: '2022-01-15',
      type: 'cat',
    });
    await expect(page.locator('dd').first()).toContainText(`HappyPet${suffix}`);

    await page.click('a:has-text("Add Visit")');
    const visitDate = tomorrow();
    await page.fill('#date', visitDate);
    await page.fill('#description', 'Wellness check');
    await page.click('button[type="submit"]');
    await page.waitForSelector('#success-message');
    await expect(page.locator('table.table-condensed')).toContainText('Wellness check');

    await page.click('a:has-text("Edit Owner")');
    await page.fill('#address', '2 Happy St');
    await page.click('button[type="submit"]');
    await page.waitForSelector('#success-message');
    await expect(page.locator('table.table-striped').first()).toContainText('2 Happy St');

    await page.click('a:has-text("Edit Pet")');
    await page.fill('#name', `HappyPetUpdated${suffix}`);
    await page.click('button[type="submit"]');
    await page.waitForSelector('#success-message');
    await expect(page.locator('dd').first()).toContainText(`HappyPetUpdated${suffix}`);
  });

  test('data persists across page reload', async ({ page }) => {
    const suffix = uniqueSuffix();

    await createOwner(page, {
      firstName: 'Persist',
      lastName: `Test${suffix}`,
      address: '100 Reload Blvd',
      city: 'Persistown',
      telephone: '1010101010',
    });
    const ownerUrl = page.url();
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    await page.goto(`/owners/${ownerId}`);
    await expect(page.locator('table.table-striped').first()).toContainText(`Persist Test${suffix}`);
    await expect(page.locator('table.table-striped').first()).toContainText('100 Reload Blvd');
    await expect(page.locator('table.table-striped').first()).toContainText('Persistown');
    await expect(page.locator('table.table-striped').first()).toContainText('1010101010');
  });
});
