import { expect } from '@playwright/test';
import { prepDemoPage, test } from './helpers';

test.beforeEach(async ({ page }) => {
  await prepDemoPage(page);
  await page.goto('/');
});

test('default language is Kazakh', async ({ page }) => {
  await expect(page.getByText('Күдікті хабарламаны тексеріңіз')).toBeVisible();
});

test('РУС toggle switches every tab, ҚАЗ switches back', async ({ page }) => {
  await page.getByRole('button', { name: 'РУС' }).click();
  await expect(page.getByText('Проверьте подозрительное сообщение')).toBeVisible();

  // Tab labels flip too.
  await expect(page.getByText('Семья')).toBeVisible();
  await page.getByText('Семья').click();
  await expect(page.getByText('Заблокировано попыток')).toBeVisible();

  await page.getByRole('button', { name: 'ҚАЗ' }).click();
  await expect(page.getByText('Бөгелген әрекеттер')).toBeVisible();
});

test('language choice persists across reload', async ({ page }) => {
  await page.getByRole('button', { name: 'РУС' }).click();
  await expect(page.getByText('Проверьте подозрительное сообщение')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Проверьте подозрительное сообщение')).toBeVisible();
});

test('Ctrl+Shift+D toggles demo mode flag', async ({ page }) => {
  const before = await page.evaluate(() => localStorage.getItem('qalqan_demo'));
  expect(before).toBe('1');
  await page.keyboard.press('Control+Shift+KeyD');
  const after = await page.evaluate(() => localStorage.getItem('qalqan_demo'));
  expect(after).not.toBe('1');
  await page.keyboard.press('Control+Shift+KeyD');
  const again = await page.evaluate(() => localStorage.getItem('qalqan_demo'));
  expect(again).toBe('1');
});
