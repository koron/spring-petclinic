import { test, expect } from '@playwright/test';
import { createOwner, addPet, uniqueSuffix } from './helpers';

test.describe('Pet CRUD', () => {
  test('add pet to owner shows pet in owner detail with success message', async ({ page }) => {
    const suffix = uniqueSuffix();
    const ownerLastName = `Owner${suffix}`;
    await createOwner(page, {
      firstName: 'Pet',
      lastName: ownerLastName,
      address: '456 Oak Ave',
      city: 'Petville',
      telephone: '2222222222',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    await addPet(page, ownerId, {
      name: `Buddy${suffix}`,
      birthDate: '2020-06-15',
      type: 'dog',
    });

    await expect(page.locator('dd')).toContainText([`Buddy${suffix}`]);
  });

  test('add pet with empty fields shows validation errors', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Valid',
      lastName: `Owner${suffix}`,
      address: '789 Pine St',
      city: 'Testown',
      telephone: '3333333333',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    await page.goto(`/owners/${ownerId}/pets/new`);
    await page.click('button[type="submit"]');
    await expect(page.locator('.has-error')).toHaveCount(2);
  });

  test('duplicate pet name for same owner shows validation error', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Dup',
      lastName: `Owner${suffix}`,
      address: '101 Maple Dr',
      city: 'Dupton',
      telephone: '4444444444',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    const petName = `Rex${suffix}`;
    await addPet(page, ownerId, {
      name: petName,
      birthDate: '2019-01-01',
      type: 'cat',
    });

    await page.goto(`/owners/${ownerId}/pets/new`);
    await page.fill('#name', petName);
    await page.fill('#birthDate', '2020-01-01');
    await page.selectOption('#type', 'dog');
    await page.click('button[type="submit"]');

    await expect(page.locator('.has-error')).toBeVisible();
    await expect(page.locator('h2')).toContainText('Pet');
  });

  test('pet type dropdown has expected options', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Type',
      lastName: `Test${suffix}`,
      address: '222 Birch Ln',
      city: 'Typetown',
      telephone: '5555555555',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    await page.goto(`/owners/${ownerId}/pets/new`);
    const options = await page.locator('#type option').allTextContents();
    expect(options).toContain('cat');
    expect(options).toContain('dog');
    expect(options).toContain('lizard');
    expect(options).toContain('snake');
    expect(options).toContain('bird');
    expect(options).toContain('hamster');
  });

  test('add pet with future birth date shows validation error', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Future',
      lastName: `Date${suffix}`,
      address: '789 Birch Rd',
      city: 'Futuretown',
      telephone: '7778889999',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    await page.goto(`/owners/${ownerId}/pets/new`);
    await page.fill('#name', `FuturePet${suffix}`);
    await page.fill('#birthDate', '2099-01-01');
    await page.selectOption('#type', 'dog');
    await page.click('button[type="submit"]');
    await expect(page.locator('.has-error')).toBeVisible();
  });

  test('edit pet updates name and shows success', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Edit',
      lastName: `PetOwner${suffix}`,
      address: '333 Elm St',
      city: 'Editown',
      telephone: '6666666666',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    const originalName = `Fluffy${suffix}`;
    await addPet(page, ownerId, {
      name: originalName,
      birthDate: '2018-05-10',
      type: 'hamster',
    });

    await page.click(`a:has-text("Edit Pet")`);
    await expect(page.locator('h2')).toHaveText('Pet');

    const updatedName = `FluffyUpdated${suffix}`;
    await page.fill('#name', updatedName);
    await page.click('button[type="submit"]');
    await page.waitForSelector('#success-message');
    await expect(page.locator('dd').first()).toContainText(updatedName);
  });
});
