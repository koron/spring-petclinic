import { test, expect } from '@playwright/test';

test.describe('i18n / Locale Switching', () => {
  test('home page shows Spanish text with lang=es', async ({ page }) => {
    await page.goto('/?lang=es');
    await expect(page.locator('h2')).toHaveText('Bienvenido');
    await expect(page.getByRole('link', { name: 'Inicio' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Buscar propietarios' })).toBeVisible();
  });

  test('find owners page shows Spanish labels with lang=es', async ({ page }) => {
    await page.goto('/owners/find?lang=es');
    await expect(page.locator('h2')).toHaveText('Buscar propietarios');
    await expect(page.getByRole('button', { name: 'Buscar propietario' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Añadir propietario' })).toBeVisible();
  });

  test('veterinarians page shows Spanish text with lang=es', async ({ page }) => {
    await page.goto('/vets.html?lang=es');
    await expect(page.locator('h2')).toHaveText('Veterinarios');
  });

  test('owner detail page shows Spanish text with lang=es', async ({ page }) => {
    await page.goto('/owners/1?lang=es');
    await expect(page.getByRole('heading', { name: 'Información del propietario' })).toBeVisible();
  });

  test('default locale remains English when no lang param', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h2')).toHaveText('Welcome');
    await expect(page.getByRole('link', { name: 'Find owners' })).toBeVisible();
  });
});
