import { Page } from '@playwright/test';

export function uniqueSuffix(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export async function createOwner(
  page: Page,
  data: { firstName: string; lastName: string; address: string; city: string; telephone: string }
) {
  await page.goto('/owners/new');
  await page.fill('#firstName', data.firstName);
  await page.fill('#lastName', data.lastName);
  await page.fill('#address', data.address);
  await page.fill('#city', data.city);
  await page.fill('#telephone', data.telephone);
  await page.click('button[type="submit"]');
  await page.waitForSelector('#success-message');
}

export async function addPet(
  page: Page,
  ownerId: string,
  data: { name: string; birthDate: string; type: string }
) {
  await page.goto(`/owners/${ownerId}/pets/new`);
  await page.fill('#name', data.name);
  await page.fill('#birthDate', data.birthDate);
  await page.selectOption('#type', data.type);
  await page.click('button[type="submit"]');
  await page.waitForSelector('#success-message');
}

export async function addVisit(
  page: Page,
  ownerId: string,
  petId: string,
  data: { date: string; description: string }
) {
  await page.goto(`/owners/${ownerId}/pets/${petId}/visits/new`);
  await page.fill('#date', data.date);
  await page.fill('#description', data.description);
  await page.click('button[type="submit"]');
  await page.waitForSelector('#success-message');
}
