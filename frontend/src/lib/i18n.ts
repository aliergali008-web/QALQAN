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
  page_check_title: { kk: 'Хабарды тексеру', ru: 'Проверка сообщения' },
  page_audio_title: { kk: 'Аудио тексеру', ru: 'Проверка аудио' },
  page_call_title: { kk: 'Қоңырау қорғанысы', ru: 'Защита звонков' },
  page_family_title: { kk: 'Отбасы тобы', ru: 'Семейная группа' },

  // Generic placeholders
  placeholder_body: { kk: '...', ru: '...' },
  loading: { kk: 'Жүктелуде...', ru: 'Загрузка...' },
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
