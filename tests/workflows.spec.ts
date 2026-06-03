import { test, expect } from '@playwright/test';
import { createOwner, addPet, addVisit, uniqueSuffix } from './helpers';

test.describe('Workflows', () => {
  const tomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const inDays = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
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

  test('visits display in chronological order', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Chrono',
      lastName: `Log${suffix}`,
      address: '888 Time Blvd',
      city: 'Orderville',
      telephone: '1818181818',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];
    const petName = `ChronoPet${suffix}`;

    await addPet(page, ownerId, {
      name: petName,
      birthDate: '2018-01-01',
      type: 'cat',
    });

    const later = inDays(2);
    const earlier = inDays(1);

    await page.click('a:has-text("Add Visit")');
    await page.evaluate((date: string) => {
      const input = document.getElementById('date') as HTMLInputElement;
      if (input) {
        input.removeAttribute('min');
        input.value = date;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, earlier);
    await page.fill('#description', 'Second visit');
    await page.click('button[type="submit"]');
    await page.waitForSelector('#success-message');

    await page.click('a:has-text("Add Visit")');
    await page.evaluate((date: string) => {
      const input = document.getElementById('date') as HTMLInputElement;
      if (input) {
        input.removeAttribute('min');
        input.value = date;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, later);
    await page.fill('#description', 'First visit');
    await page.click('button[type="submit"]');
    await page.waitForSelector('#success-message');

    const descriptions = await page.locator('table.table-condensed tr td:last-child').allTextContents();
    const dates = await page.locator('table.table-condensed tr td:first-child').allTextContents();
    expect(dates[0]).toBe(earlier);
    expect(dates[1]).toBe(later);
    expect(descriptions[0]).toBe('Second visit');
    expect(descriptions[1]).toBe('First visit');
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
