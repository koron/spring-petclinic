import { test, expect } from '@playwright/test';
import { createOwner, addPet, uniqueSuffix } from './helpers';

test.describe('Visit CRUD', () => {
  const tomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  test('add visit to pet shows visit in owner detail with success message', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Visit',
      lastName: `Test${suffix}`,
      address: '555 Cedar Rd',
      city: 'Visitown',
      telephone: '7777777777',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    await addPet(page, ownerId, {
      name: `Patient${suffix}`,
      birthDate: '2017-03-20',
      type: 'bird',
    });

    await page.click('a:has-text("Add Visit")');
    await expect(page.locator('h2')).toContainText('Visit');

    const visitDate = tomorrow();
    await page.fill('#date', visitDate);
    await page.fill('#description', 'Annual checkup');
    await page.click('button[type="submit"]');
    await page.waitForSelector('#success-message');
    await expect(page.locator('table.table-striped').last()).toContainText('Annual checkup');
  });

  test('add visit with empty fields shows validation errors', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Valid',
      lastName: `VisitOwner${suffix}`,
      address: '999 Lake Dr',
      city: 'Validtown',
      telephone: '8888888888',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    await addPet(page, ownerId, {
      name: `TestPet${suffix}`,
      birthDate: '2019-11-11',
      type: 'snake',
    });

    await page.click('a:has-text("Add Visit")');
    await page.click('button[type="submit"]');
    await expect(page.locator('.has-error')).toHaveCount(1);
  });
});
