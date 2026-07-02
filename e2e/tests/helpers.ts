import { Page, test as base } from '@playwright/test';

/** Cached demo examples (must mirror data/demo_cache/examples.json). */
export const CACHED = {
  simRu:
    'Здравствуйте! Срок действия вашей SIM-карты истекает сегодня. Чтобы не потерять номер, продиктуйте код из СМС, которое сейчас придёт. Продление бесплатное.',
  bankKk:
    'Сәлеметсіз бе! Банктің қауіпсіздік қызметі мазалайды. Сіздің картаңыздан күдікті аударым байқалды. Ақшаңызды сақтап қалу үшін оны қауіпсіз шотқа аудару керек. Бұл туралы ешкімге айтпаңыз.',
  safeOtpRu: 'Kaspi.kz: Ваш код подтверждения: 4821. Никому не сообщайте его.',
};

/** Demo mode on + deterministic TTS stub before any page script runs. */
export async function prepDemoPage(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('qalqan_demo', '1');
    // Stub speechSynthesis so agent speech never blocks or flakes in CI.
    const fakeSpeak = (u: SpeechSynthesisUtterance) => {
      setTimeout(() => u.onend && u.onend(new Event('end') as SpeechSynthesisEvent), 30);
    };
    // @ts-expect-error test stub
    window.speechSynthesis = {
      speak: fakeSpeak,
      cancel: () => {},
      getVoices: () => [],
      addEventListener: () => {},
      removeEventListener: () => {},
    };
    // Audio elements (scammer mp3 playback) end instantly.
    window.HTMLMediaElement.prototype.play = function () {
      setTimeout(() => this.dispatchEvent(new Event('ended')), 30);
      return Promise.resolve();
    };
  });
}

export const test = base;
