import { expect } from '@playwright/test';
import { prepDemoPage, test } from './helpers';

/** The only filename the demo backend recognizes (data/demo_cache/examples.json). */
const DEMO_AUDIO_FILE = {
  name: 'demo_voice_message.mp3',
  mimeType: 'audio/mpeg',
  buffer: Buffer.from('fake demo audio'),
};

test.beforeEach(async ({ page }) => {
  await prepDemoPage(page);
  await page.goto('/');
  // Exact match: the audio page's own title ("Аудио тексеру") also contains
  // "Аудио" as a substring once this tab is active.
  await page.getByRole('button', { name: 'Аудио', exact: true }).click();
});

test('demo scam clip -> red АЛАЯҚТЫҚ alert with highlighted transcript and pattern label', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await main.locator('input[type=file]').setInputFiles(DEMO_AUDIO_FILE);
  const checkButton = main.getByRole('button', { name: 'Тексеру' });
  await expect(checkButton).toBeEnabled();
  await checkButton.click();

  const alert = page.getByRole('alert');
  await expect(alert).toBeVisible();
  await expect(alert.getByText('АЛАЯҚТЫҚ!')).toBeVisible();
  await expect(alert.locator('mark').first()).toBeVisible();
  await expect(alert.getByText('SIM-карта алаяқтығы')).toBeVisible();
});

test('closing the alert returns to a fresh audio form', async ({ page }) => {
  const main = page.getByRole('main');
  await main.locator('input[type=file]').setInputFiles(DEMO_AUDIO_FILE);
  await main.getByRole('button', { name: 'Тексеру' }).click();
  await expect(page.getByRole('alert')).toBeVisible();

  await page.getByRole('button', { name: 'Түсінікті' }).click();
  await expect(page.getByRole('alert')).not.toBeVisible();
  await expect(main.getByText('Аудио файлды таңдау')).toBeVisible();
  // File cleared on close -> the check button goes back to disabled.
  await expect(main.getByRole('button', { name: 'Тексеру' })).toBeDisabled();
});

test('unknown filename -> bilingual error banner, no alert, form stays usable', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await main.locator('input[type=file]').setInputFiles({
    name: 'random.mp3',
    mimeType: 'audio/mpeg',
    buffer: Buffer.from('unknown audio'),
  });
  const checkButton = main.getByRole('button', { name: 'Тексеру' });
  await expect(checkButton).toBeEnabled();
  await checkButton.click();

  // demo_unknown_audio error banner (bilingual, kk mentions the expected filename).
  await expect(page.getByText(/demo_voice_message\.mp3/)).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  // App didn't crash: the form is still usable (file still selected -> re-enabled).
  await expect(checkButton).toBeEnabled();
  await expect(main.locator('input[type=file]')).toBeAttached();
});

test('audio scam produces a new family-feed event', async ({ page }) => {
  const main = page.getByRole('main');

  // Baseline count before the action (DB accumulates events across runs, so
  // this must be a relative check, never an absolute count).
  await page.getByText('Отбасы').click();
  const before = await page.getByText('SIM картаны қайта шығару').count();

  await page.getByRole('button', { name: 'Аудио', exact: true }).click();
  await main.locator('input[type=file]').setInputFiles(DEMO_AUDIO_FILE);
  await main.getByRole('button', { name: 'Тексеру' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('button', { name: 'Түсінікті' }).click();

  await page.getByText('Отбасы').click();
  await expect
    .poll(async () => page.getByText('SIM картаны қайта шығару').count(), { timeout: 5000 })
    .toBeGreaterThan(before);
});
