import { test, expect } from '@playwright/test';
import { createOwner, addPet, uniqueSuffix } from './helpers';

test.describe('Visit CRUD', () => {
  const tomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  test('visit form pre-fills with tomorrow date and has min attribute', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Pre',
      lastName: `Fill${suffix}`,
      address: '777 Prefill Ave',
      city: 'Prefilltown',
      telephone: '3030303030',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    await addPet(page, ownerId, {
      name: `PrefillPet${suffix}`,
      birthDate: '2019-07-04',
      type: 'bird',
    });

    await page.click('a:has-text("Add Visit")');
    const expectedMin = tomorrow();
    const minAttr = await page.locator('#date').getAttribute('min');
    expect(minAttr).toBe(expectedMin);
    const inputValue = await page.locator('#date').inputValue();
    expect(inputValue).toBe(expectedMin);
  });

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

  async function setDateInput(page: any, dateValue: string) {
    await page.evaluate((date: string) => {
      const input = document.getElementById('date') as HTMLInputElement;
      if (input) {
        input.removeAttribute('min');
        input.value = date;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const form = document.querySelector('form');
      if (form) form.setAttribute('novalidate', 'true');
    }, dateValue);
  }

  test('add visit with today date shows validation error', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Today',
      lastName: `Visit${suffix}`,
      address: '111 Today St',
      city: 'Todayville',
      telephone: '1010101010',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    await addPet(page, ownerId, {
      name: `TodayPet${suffix}`,
      birthDate: '2018-06-15',
      type: 'cat',
    });

    await page.click('a:has-text("Add Visit")');
    const today = new Date().toISOString().split('T')[0];
    await setDateInput(page, today);
    await page.fill('#description', 'Visit booked for today');
    await page.click('button[type="submit"]');
    await expect(page.locator('.has-error')).toBeVisible();
  });

  test('add visit with past date shows validation error', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Past',
      lastName: `Visit${suffix}`,
      address: '222 Past Ave',
      city: 'Pastville',
      telephone: '2020202020',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    await addPet(page, ownerId, {
      name: `PastPet${suffix}`,
      birthDate: '2017-03-10',
      type: 'dog',
    });

    await page.click('a:has-text("Add Visit")');
    await setDateInput(page, '2020-01-01');
    await page.fill('#description', 'Historical visit');
    await page.click('button[type="submit"]');
    await expect(page.locator('.has-error')).toBeVisible();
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
