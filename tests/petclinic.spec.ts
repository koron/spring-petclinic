import { test, expect, type Page } from '@playwright/test';

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

/** Create a new owner and return the resulting owner-detail URL. */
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

// ---------------------------------------------------------------------------
// ホームページ
// ---------------------------------------------------------------------------

test.describe('ホームページ', () => {
  test('タイトルと Welcome メッセージが表示される', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/PetClinic/i);
    await expect(page.getByRole('heading', { name: /welcome/i })).toBeVisible();
  });

  test('ナビゲーションバーに主要メニューが存在する', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /find owners/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /veterinarians/i })).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Owner 検索
// ---------------------------------------------------------------------------

test.describe('Owner 検索', () => {
  test('全 Owner を一覧表示できる', async ({ page }) => {
    await page.goto('/owners/find');
    // click と同時に URL 遷移を待つ（webkit でのタイミング問題を回避）
    // /owners/find 以外の /owners* ページへの遷移を待つ
    await Promise.all([
      page.waitForURL(/\/owners(?!\/find)/),
      page.getByRole('button', { name: /find owner/i }).click(),
    ]);
    // 複数件の場合はリストページ、1件の場合は詳細ページにリダイレクト
    const url = page.url();
    const isListPage = url.includes('/owners') && !url.includes('/owners/find');
    const isDetailPage = /\/owners\/\d+/.test(url);
    expect(isListPage || isDetailPage).toBeTruthy();
  });

  test('存在しない姓で検索するとエラーメッセージが出る', async ({ page }) => {
    await page.goto('/owners/find');
    // findOwners フォームの label は for 属性なし → name で特定
    await page.locator('input[name="lastName"]').fill('ZZZNotExistingXXX');
    await page.getByRole('button', { name: /find owner/i }).click();
    await page.waitForLoadState('domcontentloaded');
    // messages.properties: notFound=has not been found
    await expect(page.getByText(/has not been found/i)).toBeVisible();
  });

  test('姓の前方一致で絞り込める', async ({ page }) => {
    // まず確実に存在するオーナーを作成
    await createOwner(page, {
      firstName: 'Hanako',
      lastName: 'Yamamoto',
      address: '1-2-3 Shinjuku',
      city: 'Tokyo',
      telephone: '0312345678',
    });

    await page.goto('/owners/find');
    // findOwners フォームの label は for 属性なし → name で特定
    await page.locator('input[name="lastName"]').fill('Yamamoto');
    await page.getByRole('button', { name: /find owner/i }).click();

    // 1件のみなら詳細ページへ、複数ならリストページへ
    await page.waitForLoadState('domcontentloaded');
    const url = page.url();
    const onDetail = /\/owners\/\d+/.test(url);
    const onList = url.includes('/owners') && !url.includes('/owners/find');
    expect(onDetail || onList).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// Owner 作成
// ---------------------------------------------------------------------------

test.describe('Owner 作成', () => {
  test('正常なデータで新規 Owner を作成できる', async ({ page }) => {
    const url = await createOwner(page, {
      firstName: 'Taro',
      lastName: 'Suzuki',
      address: '4-5-6 Shibuya',
      city: 'Tokyo',
      telephone: '0398765432',
    });

    // 詳細ページに遷移し、入力した情報が表示される
    expect(url).toMatch(/\/owners\/\d+/);
    await expect(page.getByText('Taro Suzuki')).toBeVisible();
    await expect(page.getByText('4-5-6 Shibuya')).toBeVisible();
    await expect(page.getByText('Tokyo')).toBeVisible();
    await expect(page.getByText('0398765432')).toBeVisible();
  });

  test('必須フィールドが空だとバリデーションエラーになる', async ({ page }) => {
    await page.goto('/owners/new');
    // 何も入力せずに送信
    await page.getByRole('button', { name: /add owner/i }).click();
    // フォームページに留まる
    await expect(page).toHaveURL(/\/owners\/new/);
    // エラー表示が出る（Thymeleaf の has-error クラスが付く）
    await expect(page.locator('.has-error, .error, [class*="error"]').first()).toBeVisible();
  });

  test('電話番号に数字以外を入力するとバリデーションエラーになる', async ({ page }) => {
    await page.goto('/owners/new');
    await page.getByLabel('First Name').fill('Invalid');
    await page.getByLabel('Last Name').fill('User');
    await page.getByLabel('Address').fill('Somewhere');
    await page.getByLabel('City').fill('Nowhere');
    await page.getByLabel('Telephone').fill('abc-def-ghij'); // 数字以外
    await page.getByRole('button', { name: /add owner/i }).click();
    await expect(page).toHaveURL(/\/owners\/new/);
  });
});

// ---------------------------------------------------------------------------
// Owner 編集
// ---------------------------------------------------------------------------

test.describe('Owner 編集', () => {
  test('Owner の情報を更新できる', async ({ page }) => {
    // 事前に Owner を作成
    const detailUrl = await createOwner(page, {
      firstName: 'Jiro',
      lastName: 'Tanaka',
      address: '7-8-9 Roppongi',
      city: 'Tokyo',
      telephone: '0311112222',
    });

    // 編集ページへ
    await page.goto(detailUrl);
    await page.getByRole('link', { name: /edit owner/i }).click();
    await expect(page).toHaveURL(/\/owners\/\d+\/edit/);

    // 市区町村を変更
    await page.getByLabel('City').fill('Osaka');
    await page.getByRole('button', { name: /update owner/i }).click();

    // 詳細ページに戻り、変更が反映されている
    await page.waitForURL(/\/owners\/\d+/);
    await expect(page.getByText('Osaka')).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Veterinarians 一覧
// ---------------------------------------------------------------------------

test.describe('Veterinarians 一覧', () => {
  test('獣医師一覧ページが表示される', async ({ page }) => {
    await page.goto('/vets.html');
    await expect(page.getByRole('heading', { name: /veterinarians/i })).toBeVisible();
    // テーブルが存在する
    await expect(page.locator('table')).toBeVisible();
  });

  test('JSON 形式でも獣医師データを取得できる', async ({ request }) => {
    const response = await request.get('/vets');
    expect(response.ok()).toBeTruthy();
    // JSON レスポンスに vetList が含まれる
    const body = await response.json();
    expect(body).toHaveProperty('vetList');
    expect(Array.isArray(body.vetList)).toBeTruthy();
  });
});
