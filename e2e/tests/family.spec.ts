import { expect } from '@playwright/test';
import { CACHED, prepDemoPage, test } from './helpers';

test.beforeEach(async ({ page }) => {
  await prepDemoPage(page);
  await page.goto('/');
});

test('scam check produces a family-feed event within 3s', async ({ page }) => {
  await page.getByRole('textbox').fill(CACHED.simRu);
  await page.getByRole('main').getByRole('button', { name: 'Тексеру' }).click();
  await expect(page.getByText('АЛАЯҚТЫҚ!')).toBeVisible();
  await page.getByRole('button', { name: 'Түсінікті' }).click();

  await page.getByText('Отбасы').click();
  // Feed shows the SIM scheme event (poll interval 1.5s -> allow 3s).
  await expect(page.getByText('SIM картаны қайта шығару').first()).toBeVisible({ timeout: 3000 });
  // Stats row is present with the blocked-attempts card.
  await expect(page.getByText('Бөгелген әрекеттер')).toBeVisible();
});

test('family members are listed', async ({ page }) => {
  await page.getByText('Отбасы').click();
  await expect(page.getByText('Әже', { exact: true })).toBeVisible();
  await expect(page.getByText('Ата', { exact: true })).toBeVisible();
});
