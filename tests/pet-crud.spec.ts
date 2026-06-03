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

  test('case-insensitive duplicate pet name shows validation error', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Case',
      lastName: `Sensitive${suffix}`,
      address: '321 Case Ct',
      city: 'Caseville',
      telephone: '1212121212',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    const petName = `Max${suffix}`;
    await addPet(page, ownerId, {
      name: petName,
      birthDate: '2019-01-01',
      type: 'cat',
    });

    await page.goto(`/owners/${ownerId}/pets/new`);
    await page.fill('#name', petName.toLowerCase());
    await page.fill('#birthDate', '2020-01-01');
    await page.selectOption('#type', 'dog');
    await page.click('button[type="submit"]');
    await expect(page.locator('.has-error')).toBeVisible();
  });

  test('edit pet keeping same name succeeds', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Keep',
      lastName: `Name${suffix}`,
      address: '444 Same St',
      city: 'Keepville',
      telephone: '1414141414',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    const petName = `Same${suffix}`;
    await addPet(page, ownerId, {
      name: petName,
      birthDate: '2017-08-15',
      type: 'dog',
    });

    await page.click('a:has-text("Edit Pet")');
    await page.fill('#birthDate', '2018-08-15');
    await page.click('button[type="submit"]');
    await page.waitForSelector('#success-message');
    await expect(page.locator('#success-message')).toBeVisible();
    await expect(page.locator('dd').first()).toContainText(petName);
  });

  test('pets are listed in alphabetical order', async ({ page }) => {
    const suffix = uniqueSuffix();
    await createOwner(page, {
      firstName: 'Alpha',
      lastName: `Order${suffix}`,
      address: '777 Order Ave',
      city: 'Sortville',
      telephone: '1616161616',
    });
    const ownerId = new URL(page.url()).pathname.match(/\/owners\/(\d+)/)![1];

    await addPet(page, ownerId, { name: `Zebra${suffix}`, birthDate: '2020-01-01', type: 'cat' });
    await addPet(page, ownerId, { name: `Apple${suffix}`, birthDate: '2020-01-01', type: 'dog' });
    await addPet(page, ownerId, { name: `Mango${suffix}`, birthDate: '2020-01-01', type: 'bird' });

    const petNames = await page.locator('dd').allTextContents();
    const filtered = petNames.filter(n => n.includes(suffix));
    expect(filtered[0]).toContain('Apple');
    expect(filtered[1]).toContain('Mango');
    expect(filtered[2]).toContain('Zebra');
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
