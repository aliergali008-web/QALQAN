import { useContext } from 'react'
import { AppContext } from '../context/AppContext'

export type Lang = 'kk' | 'ru'

export const STR = {
  // App shell
  app_name: { kk: 'Қалқан', ru: 'Қалқан' },
  app_tagline: { kk: 'Отбасылық алаяқтықтан қорғаныс', ru: 'Семейный щит от мошенников' },

  // Tab bar
  tab_check: { kk: 'Тексеру', ru: 'Проверка' },
  tab_audio: { kk: 'Аудио', ru: 'Аудио' },
  tab_call: { kk: 'Қоңырау', ru: 'Звонок' },
  tab_family: { kk: 'Отбасы', ru: 'Семья' },

  // Lang toggle
  lang_kk: { kk: 'ҚАЗ', ru: 'ҚАЗ' },
  lang_ru: { kk: 'РУС', ru: 'РУС' },

  // Page titles (placeholders, filled in later)
  page_check_title: {
    kk: 'Күдікті хабарламаны тексеріңіз',
    ru: 'Проверьте подозрительное сообщение',
  },
  page_audio_title: { kk: 'Аудио тексеру', ru: 'Проверка аудио' },
  page_call_title: { kk: 'Қоңырау қорғанысы', ru: 'Защита звонков' },
  page_family_title: { kk: 'Отбасы тобы', ru: 'Семейная группа' },

  // Generic placeholders
  placeholder_body: { kk: '...', ru: '...' },
  loading: { kk: 'Жүктелуде...', ru: 'Загрузка...' },

  // Check page (F1)
  check_textarea_placeholder: {
    kk: 'Хабарламаны осында қойыңыз...',
    ru: 'Вставьте сообщение сюда...',
  },
  check_paste_button: { kk: 'Қою', ru: 'Вставить' },
  check_submit_button: { kk: 'Тексеру', ru: 'Проверить' },
  check_loading_label: { kk: 'Тексерілуде...', ru: 'Проверяем...' },

  // Error banner
  error_generic: {
    kk: 'Сервермен байланыс жоқ. Кейінірек қайталап көріңіз.',
    ru: 'Нет связи с сервером. Попробуйте позже.',
  },
  error_close: { kk: 'Жабу', ru: 'Закрыть' },

  // Verdict alert
  verdict_scam_title: { kk: 'АЛАЯҚТЫҚ!', ru: 'МОШЕННИКИ!' },
  verdict_scam_subtitle: {
    kk: 'Ешқандай код айтпаңыз!',
    ru: 'Никому не называйте код!',
  },
  verdict_suspicious_title: { kk: 'Күдікті!', ru: 'Подозрительно!' },
  verdict_safe_title: { kk: 'Қауіпсіз', ru: 'Безопасно' },
  verdict_risk_label: { kk: 'Қауіп', ru: 'Риск' },
  verdict_pattern_label: { kk: 'Түрі', ru: 'Тип' },
  verdict_advice_label: { kk: 'Кеңес', ru: 'Совет' },
  verdict_transcript_label: { kk: 'Хабарлама мәтіні', ru: 'Текст сообщения' },
  verdict_close_button: { kk: 'Түсінікті', ru: 'Понятно' },

  // Scam type labels (10 backend slugs)
  scam_type_fake_bank_security: {
    kk: 'Жалған банк қауіпсіздігі',
    ru: 'Фальшивая служба безопасности банка',
  },
  scam_type_sim_reissue: { kk: 'SIM картаны қайта шығару', ru: 'Перевыпуск SIM-карты' },
  scam_type_otp_phishing: { kk: 'SMS кодын фишинг жасау', ru: 'Фишинг SMS-кода' },
  scam_type_fake_authority: {
    kk: 'Жалған мемлекеттік орган',
    ru: 'Фальшивый государственный орган',
  },
  scam_type_fake_courier: { kk: 'Жалған курьер', ru: 'Фальшивый курьер' },
  scam_type_kaspi_payout: { kk: 'Жалған Kaspi төлемі', ru: 'Фальшивая выплата Kaspi' },
  scam_type_relative_trouble: {
    kk: '«Туыс апатқа ұшырады» айласы',
    ru: 'Обман «родственник попал в беду»',
  },
  scam_type_investment_pyramid: {
    kk: 'Инвестициялық пирамида',
    ru: 'Инвестиционная пирамида',
  },
  scam_type_other_scam: { kk: 'Басқа алаяқтық түрі', ru: 'Другой вид мошенничества' },
  scam_type_none: { kk: 'Анықталмады', ru: 'Не определено' },

  // Family page (F1 event feed)
  family_stats_blocked_label: { kk: 'Бөгелген әрекеттер', ru: 'Заблокировано попыток' },
  family_stats_money_label: { kk: 'Қауіпте болған сома', ru: 'Сумма под угрозой' },
  family_stats_estimate: { kk: 'болжам', ru: 'оценка' },
  family_member_protected_label: { kk: 'қорғауда', ru: 'под защитой' },
  family_feed_empty_title: { kk: 'Әзірге қауіп жоқ', ru: 'Пока угроз нет' },
} as const

export type StrKey = keyof typeof STR

export function t(key: StrKey, lang: Lang): string {
  return STR[key][lang]
}

export function useT(): (key: StrKey) => string {
  const ctx = useContext(AppContext)
  const lang = ctx?.lang ?? 'kk'
  return (key: StrKey) => t(key, lang)
}
