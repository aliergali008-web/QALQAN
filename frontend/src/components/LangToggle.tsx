import { useApp } from '../context/AppContext'
import { useT } from '../lib/i18n'

export default function LangToggle() {
  const { lang, setLang } = useApp()
  const t = useT()

  return (
    <div className="flex items-center rounded-full bg-white/15 p-0.5 text-sm font-bold">
      <button
        type="button"
        onClick={() => setLang('kk')}
        className={[
          'flex min-h-12 items-center justify-center rounded-full px-4 transition-colors',
          lang === 'kk' ? 'bg-white text-[#0F2A5F]' : 'text-white/80',
        ].join(' ')}
      >
        {t('lang_kk')}
      </button>
      <button
        type="button"
        onClick={() => setLang('ru')}
        className={[
          'flex min-h-12 items-center justify-center rounded-full px-4 transition-colors',
          lang === 'ru' ? 'bg-white text-[#0F2A5F]' : 'text-white/80',
        ].join(' ')}
      >
        {t('lang_ru')}
      </button>
    </div>
  )
}
