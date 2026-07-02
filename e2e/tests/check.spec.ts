import { expect } from '@playwright/test';
import { CACHED, prepDemoPage, test } from './helpers';

test.beforeEach(async ({ page }) => {
  await prepDemoPage(page);
  await page.goto('/');
});

test('cached scam example -> instant red АЛАЯҚТЫҚ alert', async ({ page }) => {
  await page.getByRole('textbox').fill(CACHED.simRu);
  const started = Date.now();
  await page.getByRole('main').getByRole('button', { name: 'Тексеру' }).click();
  await expect(page.getByText('АЛАЯҚТЫҚ!')).toBeVisible({ timeout: 1500 });
  expect(Date.now() - started).toBeLessThan(1500); // cache renders instantly
  await expect(page.getByText('Ешқандай код айтпаңыз!')).toBeVisible();
});

test('cached Kazakh bank example -> scam with pattern label', async ({ page }) => {
  await page.getByRole('textbox').fill(CACHED.bankKk);
  await page.getByRole('main').getByRole('button', { name: 'Тексеру' }).click();
  await expect(page.getByText('АЛАЯҚТЫҚ!')).toBeVisible();
  await expect(page.getByText(/Жалған банк қауіпсіздік қызметі/)).toBeVisible();
});

test('cached safe example -> green Қауіпсіз', async ({ page }) => {
  await page.getByRole('textbox').fill(CACHED.safeOtpRu);
  await page.getByRole('main').getByRole('button', { name: 'Тексеру' }).click();
  await expect(page.getByText('Қауіпсіз', { exact: true })).toBeVisible();
});

test('unknown scammy text -> heuristic still renders a red alert (no error)', async ({ page }) => {
  await page
    .getByRole('textbox')
    .fill('Это служба безопасности, срочно продиктуйте код из СМС чтобы спасти деньги');
  await page.getByRole('main').getByRole('button', { name: 'Тексеру' }).click();
  await expect(page.getByText('АЛАЯҚТЫҚ!')).toBeVisible();
});

test('closing the alert returns to the form', async ({ page }) => {
  await page.getByRole('textbox').fill(CACHED.simRu);
  await page.getByRole('main').getByRole('button', { name: 'Тексеру' }).click();
  await expect(page.getByText('АЛАЯҚТЫҚ!')).toBeVisible();
  await page.getByRole('button', { name: 'Түсінікті' }).click();
  await expect(page.getByText('АЛАЯҚТЫҚ!')).not.toBeVisible();
  await expect(page.getByRole('textbox')).toBeVisible();
});
