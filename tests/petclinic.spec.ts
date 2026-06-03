import { test, expect, type Page } from '@playwright/test';

// =============================================================================
// PITFALLS — read before adding tests
// =============================================================================
//
// 1. Form submit + URL check: always use Promise.all (webkit timing issue)
//
//    BAD  — waitForLoadState resolves immediately if the page is already loaded:
//      await page.getByRole('button', ...).click();
//      await page.waitForLoadState('domcontentloaded');  // <-- resolves too early
//      expect(page.url()).toMatch(...);
//
//    GOOD — start waiting before the click fires:
//      await Promise.all([
//        page.waitForURL(/pattern-that-excludes-current-url/),
//        page.getByRole('button', ...).click(),
//      ]);
//
// 2. findOwners form labels: use locator('input[name="lastName"]'), not getByLabel()
//    The <label> in findOwners.html has no `for` attribute.
//
// 3. Date inputs with min attribute: remove min before filling a past date
//      await page.locator('input[name="date"]').evaluate(
//        (el, v) => { el.removeAttribute('min'); el.value = v; }, pastDate
//      );
//
// =============================================================================


// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function createOwner(
  page: Page,
  data: { firstName: string; lastName: string; address: string; city: string; telephone: string },
) {
  await page.goto('/owners/new');
  await page.getByLabel('First Name').fill(data.firstName);
  await page.getByLabel('Last Name').fill(data.lastName);
  await page.getByLabel('Address').fill(data.address);
  await page.getByLabel('City').fill(data.city);
  await page.getByLabel('Telephone').fill(data.telephone);
  await page.getByRole('button', { name: /add owner/i }).click();
  await page.waitForURL(/\/owners\/\d+/);
  return page.url();
}

async function createPet(
  page: Page,
  ownerUrl: string,
  data: { name: string; birthDate: string; type: string },
) {
  const ownerId = ownerUrl.match(/\/owners\/(\d+)/)?.[1];
  await page.goto(`/owners/${ownerId}/pets/new`);
  await page.getByLabel('Name').fill(data.name);
  await page.getByLabel('Birth Date').fill(data.birthDate);
  await page.locator('select[name="type"]').selectOption({ label: data.type });
  await page.getByRole('button', { name: /add pet/i }).click();
  await page.waitForURL(/\/owners\/\d+$/);
  return page.url();
}

function dateOffset(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

// ---------------------------------------------------------------------------
// Homepage
// ---------------------------------------------------------------------------

test.describe('Homepage', () => {
  test('title and welcome message are displayed', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/PetClinic/i);
    await expect(page.getByRole('heading', { name: /welcome/i })).toBeVisible();
  });

  test('navigation bar has main menu links', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /find owners/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /veterinarians/i })).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Owner search
// ---------------------------------------------------------------------------

test.describe('Owner search', () => {
  test('empty search shows all owners', async ({ page }) => {
    await page.goto('/owners/find');
    await Promise.all([
      page.waitForURL(/\/owners(?!\/find)/),
      page.getByRole('button', { name: /find owner/i }).click(),
    ]);
    const url = page.url();
    const isListPage = url.includes('/owners') && !url.includes('/owners/find');
    const isDetailPage = /\/owners\/\d+/.test(url);
    expect(isListPage || isDetailPage).toBeTruthy();
  });

  test('unknown last name shows error message', async ({ page }) => {
    await page.goto('/owners/find');
    await page.locator('input[name="lastName"]').fill('ZZZNotExistingXXX');
    await page.getByRole('button', { name: /find owner/i }).click();
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByText(/has not been found/i)).toBeVisible();
  });

  test('prefix search narrows results', async ({ page }) => {
    await createOwner(page, {
      firstName: 'Hanako', lastName: 'Yamamoto',
      address: '1-2-3 Shinjuku', city: 'Tokyo', telephone: '0312345678',
    });
    await page.goto('/owners/find');
    await page.locator('input[name="lastName"]').fill('Yamamoto');
    await Promise.all([
      page.waitForURL(/\/owners(?!\/find)/),
      page.getByRole('button', { name: /find owner/i }).click(),
    ]);
    const url = page.url();
    expect(/\/owners\/\d+/.test(url) || (url.includes('/owners') && !url.includes('/owners/find'))).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// Owner search pagination
// ---------------------------------------------------------------------------

test.describe('Owner search pagination', () => {
  test('full search shows Next link (seed data has 10 owners, 5 per page)', async ({ page }) => {
    await page.goto('/owners/find');
    await Promise.all([
      page.waitForURL(/\/owners(?!\/find)/),
      page.getByRole('button', { name: /find owner/i }).click(),
    ]);
    await expect(page.locator('a[title="Next"]')).toBeVisible();
  });

  test('Next then Previous returns to page 1', async ({ page }) => {
    await page.goto('/owners/find');
    await Promise.all([
      page.waitForURL(/\/owners(?!\/find)/),
      page.getByRole('button', { name: /find owner/i }).click(),
    ]);
    await page.locator('a[title="Next"]').click();
    await page.waitForLoadState('domcontentloaded');
    await expect(page.locator('a[title="Previous"]')).toBeVisible();
    await page.locator('a[title="Previous"]').click();
    await page.waitForLoadState('domcontentloaded');
    expect(page.url()).toMatch(/page=1/);
  });
});

// ---------------------------------------------------------------------------
// Owner create
// ---------------------------------------------------------------------------

test.describe('Owner create', () => {
  test('valid data creates owner and shows detail page', async ({ page }) => {
    const url = await createOwner(page, {
      firstName: 'Taro', lastName: 'Suzuki',
      address: '4-5-6 Shibuya', city: 'Tokyo', telephone: '0398765432',
    });
    expect(url).toMatch(/\/owners\/\d+/);
    await expect(page.getByText('Taro Suzuki')).toBeVisible();
    await expect(page.getByText('4-5-6 Shibuya')).toBeVisible();
    await expect(page.getByText('0398765432')).toBeVisible();
  });

  test('empty required fields shows validation error', async ({ page }) => {
    await page.goto('/owners/new');
    await page.getByRole('button', { name: /add owner/i }).click();
    await expect(page).toHaveURL(/\/owners\/new/);
    await expect(page.locator('.has-error, .error, [class*="error"]').first()).toBeVisible();
  });

  test('non-numeric telephone shows validation error', async ({ page }) => {
    await page.goto('/owners/new');
    await page.getByLabel('First Name').fill('Invalid');
    await page.getByLabel('Last Name').fill('User');
    await page.getByLabel('Address').fill('Somewhere');
    await page.getByLabel('City').fill('Nowhere');
    await page.getByLabel('Telephone').fill('abc-def-ghij');
    await page.getByRole('button', { name: /add owner/i }).click();
    await expect(page).toHaveURL(/\/owners\/new/);
  });
});

// ---------------------------------------------------------------------------
// Owner detail
// ---------------------------------------------------------------------------

test.describe('Owner detail', () => {
  test('flash message shown immediately after creation', async ({ page }) => {
    await page.goto('/owners/new');
    await page.getByLabel('First Name').fill('Flash');
    await page.getByLabel('Last Name').fill('Tester');
    await page.getByLabel('Address').fill('1-1-1 Test');
    await page.getByLabel('City').fill('Tokyo');
    await page.getByLabel('Telephone').fill('0312340000');
    await page.getByRole('button', { name: /add owner/i }).click();
    await page.waitForURL(/\/owners\/\d+/);
    await expect(page.locator('#success-message')).toBeVisible();
    await expect(page.locator('#success-message')).toContainText('New Owner Created');
  });

  test('detail page shows Edit Owner and Add New Pet links', async ({ page }) => {
    const url = await createOwner(page, {
      firstName: 'Link', lastName: 'Checker',
      address: '2-2-2 Test', city: 'Osaka', telephone: '0612340000',
    });
    await page.goto(url);
    await expect(page.getByRole('link', { name: /edit owner/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /add new pet/i })).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Owner edit
// ---------------------------------------------------------------------------

test.describe('Owner edit', () => {
  test('updating city reflects on detail page', async ({ page }) => {
    const detailUrl = await createOwner(page, {
      firstName: 'Jiro', lastName: 'Tanaka',
      address: '7-8-9 Roppongi', city: 'Tokyo', telephone: '0311112222',
    });
    await page.goto(detailUrl);
    await page.getByRole('link', { name: /edit owner/i }).click();
    await expect(page).toHaveURL(/\/owners\/\d+\/edit/);
    await page.getByLabel('City').fill('Osaka');
    await page.getByRole('button', { name: /update owner/i }).click();
    await page.waitForURL(/\/owners\/\d+/);
    await expect(page.getByText('Osaka')).toBeVisible();
    await expect(page.locator('#success-message')).toContainText('Owner Values Updated');
  });

  test('non-numeric telephone in edit form shows validation error', async ({ page }) => {
    const detailUrl = await createOwner(page, {
      firstName: 'Edit', lastName: 'Validate',
      address: '3-3-3 Test', city: 'Nagoya', telephone: '0512340000',
    });
    await page.goto(detailUrl);
    await page.getByRole('link', { name: /edit owner/i }).click();
    await page.getByLabel('Telephone').fill('invalid-tel');
    await page.getByRole('button', { name: /update owner/i }).click();
    await expect(page).toHaveURL(/\/owners\/\d+\/edit/);
    await expect(page.locator('.has-error')).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Pet add
// ---------------------------------------------------------------------------

test.describe('Pet add', () => {
  test('valid pet appears in owner detail Pets section', async ({ page }) => {
    const ownerUrl = await createOwner(page, {
      firstName: 'Pet', lastName: 'Owner',
      address: '4-4-4 Test', city: 'Sapporo', telephone: '0112340000',
    });
    await createPet(page, ownerUrl, { name: 'Pochi', birthDate: '2020-06-15', type: 'dog' });
    await expect(page.getByText('Pochi')).toBeVisible();
    await expect(page.locator('#success-message')).toContainText('New Pet has been Added');
  });

  test('empty name shows validation error', async ({ page }) => {
    const ownerUrl = await createOwner(page, {
      firstName: 'Pet', lastName: 'NoName',
      address: '5-5-5 Test', city: 'Fukuoka', telephone: '0922340000',
    });
    const ownerId = ownerUrl.match(/\/owners\/(\d+)/)?.[1];
    await page.goto(`/owners/${ownerId}/pets/new`);
    await page.getByLabel('Birth Date').fill('2020-01-01');
    await page.locator('select[name="type"]').selectOption({ label: 'cat' });
    await page.getByRole('button', { name: /add pet/i }).click();
    await expect(page).toHaveURL(/\/pets\/new/);
    await expect(page.locator('.has-error')).toBeVisible();
  });

  test('duplicate pet name for same owner shows error', async ({ page }) => {
    const ownerUrl = await createOwner(page, {
      firstName: 'Pet', lastName: 'Dup',
      address: '6-6-6 Test', city: 'Sendai', telephone: '0222340000',
    });
    await createPet(page, ownerUrl, { name: 'Kuro', birthDate: '2019-03-10', type: 'cat' });
    const ownerId = ownerUrl.match(/\/owners\/(\d+)/)?.[1];
    await page.goto(`/owners/${ownerId}/pets/new`);
    await page.getByLabel('Name').fill('Kuro');
    await page.getByLabel('Birth Date').fill('2021-05-20');
    await page.locator('select[name="type"]').selectOption({ label: 'cat' });
    await page.getByRole('button', { name: /add pet/i }).click();
    await expect(page).toHaveURL(/\/pets\/new/);
    await expect(page.locator('.has-error')).toBeVisible();
  });

  test('future birth date shows validation error', async ({ page }) => {
    const ownerUrl = await createOwner(page, {
      firstName: 'Pet', lastName: 'Future',
      address: '7-7-7 Test', city: 'Hiroshima', telephone: '0822340000',
    });
    const ownerId = ownerUrl.match(/\/owners\/(\d+)/)?.[1];
    await page.goto(`/owners/${ownerId}/pets/new`);
    await page.getByLabel('Name').fill('FutureDog');
    await page.getByLabel('Birth Date').fill(dateOffset(10));
    await page.locator('select[name="type"]').selectOption({ label: 'dog' });
    await page.getByRole('button', { name: /add pet/i }).click();
    await expect(page).toHaveURL(/\/pets\/new/);
    await expect(page.locator('.has-error')).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Pet edit
// ---------------------------------------------------------------------------

test.describe('Pet edit', () => {
  test('updated name, date and type reflect on detail page', async ({ page }) => {
    const ownerUrl = await createOwner(page, {
      firstName: 'Edit', lastName: 'Pet',
      address: '8-8-8 Test', city: 'Kyoto', telephone: '0752340000',
    });
    await createPet(page, ownerUrl, { name: 'OldName', birthDate: '2018-01-01', type: 'cat' });
    await page.getByRole('link', { name: /edit pet/i }).click();
    await expect(page).toHaveURL(/\/pets\/\d+\/edit/);
    await page.getByLabel('Name').fill('NewName');
    await page.getByLabel('Birth Date').fill('2019-06-15');
    await page.locator('select[name="type"]').selectOption({ label: 'dog' });
    await page.getByRole('button', { name: /update pet/i }).click();
    await page.waitForURL(/\/owners\/\d+$/);
    await expect(page.getByText('NewName')).toBeVisible();
    await expect(page.getByText('2019-06-15')).toBeVisible();
    await expect(page.locator('#success-message')).toContainText('Pet details has been edited');
  });
});

// ---------------------------------------------------------------------------
// Visit add
// ---------------------------------------------------------------------------

test.describe('Visit add', () => {
  test('future date visit is booked and shown on detail page', async ({ page }) => {
    const ownerUrl = await createOwner(page, {
      firstName: 'Visit', lastName: 'Owner',
      address: '9-9-9 Test', city: 'Kobe', telephone: '0782340000',
    });
    await createPet(page, ownerUrl, { name: 'Rocky', birthDate: '2021-01-01', type: 'dog' });
    await page.getByRole('link', { name: /add visit/i }).click();
    await expect(page).toHaveURL(/\/visits\/new/);
    await page.getByLabel('Date').fill(dateOffset(1));
    await page.getByLabel('Description').fill('Annual checkup');
    await page.getByRole('button', { name: /add visit/i }).click();
    await page.waitForURL(/\/owners\/\d+$/);
    await expect(page.locator('#success-message')).toContainText('Your visit has been booked');
    await expect(page.getByText('Annual checkup')).toBeVisible();
  });

  test('past date visit shows validation error', async ({ page }) => {
    const ownerUrl = await createOwner(page, {
      firstName: 'Visit', lastName: 'Past',
      address: '10-10-10 Test', city: 'Nara', telephone: '0742340000',
    });
    await createPet(page, ownerUrl, { name: 'Buddy', birthDate: '2021-02-01', type: 'dog' });
    await page.getByRole('link', { name: /add visit/i }).click();
    // min 属性によるブラウザバリデーションを回避して過去日付を直接セット
    await page.locator('input[name="date"]').evaluate((el, v) => { (el as HTMLInputElement).removeAttribute('min'); (el as HTMLInputElement).value = v; }, dateOffset(-1));
    await page.getByLabel('Description').fill('Past visit');
    await page.getByRole('button', { name: /add visit/i }).click();
    await expect(page).toHaveURL(/\/visits\/new/);
    await expect(page.locator('.has-error')).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Veterinarians list
// ---------------------------------------------------------------------------

test.describe('Veterinarians list', () => {
  test('vet list page shows table', async ({ page }) => {
    await page.goto('/vets.html');
    await expect(page.getByRole('heading', { name: /veterinarians/i })).toBeVisible();
    await expect(page.locator('table')).toBeVisible();
  });

  test('GET /vets returns JSON with vetList array', async ({ request }) => {
    const response = await request.get('/vets');
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body).toHaveProperty('vetList');
    expect(Array.isArray(body.vetList)).toBeTruthy();
  });
});
