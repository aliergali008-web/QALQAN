import { expect, Page } from '@playwright/test';
import { prepDemoPage, test } from './helpers';

/** Starts the scripted demo call and answers it, landing on the active transcript. */
async function startAndAnswer(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Қоңырауды имитациялау' }).click();
  await expect(page.getByText('Кіріс қоңырау')).toBeVisible();
  await expect(page.getByText('Белгісіз нөмір')).toBeVisible();
  await page.getByRole('button', { name: 'Қабылдау' }).click();
  await expect(page.getByTestId('call-transcript')).toBeVisible();
}

/** Hold-to-talk: pointerdown, brief hold, pointerup (the one allowed fixed delay). */
async function pressAndRelease(page: Page): Promise<void> {
  const ptt = page.getByTestId('push-to-talk');
  await ptt.dispatchEvent('pointerdown', { pointerId: 1 });
  await page.waitForTimeout(200);
  await ptt.dispatchEvent('pointerup', { pointerId: 1 });
}

/** A turn that does NOT end the call: wait for the busy flag to clear (button re-enabled). */
async function doTurn(page: Page): Promise<void> {
  await pressAndRelease(page);
  await expect(page.getByTestId('push-to-talk')).toBeEnabled();
}

/** The final scripted turn ends the call, so wait for the verdict alert instead. */
async function doFinalTurn(page: Page): Promise<void> {
  await pressAndRelease(page);
  await expect(page.getByRole('alert')).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await prepDemoPage(page);
  await page.goto('/');
  // Exact match: FamilyPage also has a "Қазір қоңырау шалу" quick-action
  // button whose text contains "Қоңырау" as a substring.
  await page.getByRole('button', { name: 'Қоңырау', exact: true }).click();
});

test('full scripted call ends in a red scam alert with the matched pattern', async ({ page }) => {
  await startAndAnswer(page);
  const transcript = page.getByTestId('call-transcript');

  await doTurn(page); // turn 1: agent asks which bank
  await expect(transcript).toContainText('Нақты қай банктің');

  await doTurn(page); // turn 2: agent refuses to give the SMS code
  await expect(transcript).toContainText('ешқашан СМС-тегі кодты сұрамайды');

  await doFinalTurn(page); // turn 3: end_call -> verdict alert
  const alert = page.getByRole('alert');
  await expect(alert.getByText('АЛАЯҚТЫҚ!')).toBeVisible();
  await expect(alert.getByText(/Жалған банк қауіпсіздік қызметі/)).toBeVisible();
});

test('suspicious chip appears mid-call; the alert only turns red at the end', async ({ page }) => {
  await startAndAnswer(page);

  await doTurn(page); // turn 1 -> verdict_so_far: suspicious
  await expect(page.getByTestId('call-verdict-chip')).toHaveText('Күдікті');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('closing the final alert returns CallPage to idle', async ({ page }) => {
  await startAndAnswer(page);
  await doTurn(page);
  await doTurn(page);
  await doFinalTurn(page);

  await page.getByRole('button', { name: 'Түсінікті' }).click();
  await expect(page.getByRole('alert')).not.toBeVisible();
  await expect(page.getByText('Қоңырауды имитациялау')).toBeVisible();
});

test('the call produces a new family-feed event', async ({ page }) => {
  // Baseline count before the action (DB accumulates events across runs, so
  // this must be a relative check, never an absolute count).
  await page.getByText('Отбасы').click();
  const before = await page.getByText('Жалған банк қауіпсіздігі').count();
  await page.getByRole('button', { name: 'Қоңырау', exact: true }).click();

  await startAndAnswer(page);
  await doTurn(page);
  await doTurn(page);
  await doFinalTurn(page);
  await page.getByRole('button', { name: 'Түсінікті' }).click();

  await page.getByText('Отбасы').click();
  await expect
    .poll(async () => page.getByText('Жалған банк қауіпсіздігі').count(), { timeout: 5000 })
    .toBeGreaterThan(before);
});
