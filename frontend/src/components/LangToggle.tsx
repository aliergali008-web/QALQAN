import { useApp } from '../context/AppContext'
import { useT } from '../lib/i18n'

export default function LangToggle() {
  const { lang, setLang } = useApp()
  const t = useT()

  return (
    <div className="glass-panel-soft flex items-center gap-1 rounded-full p-1 text-[10px] font-bold tracking-tight">
      <button
        type="button"
        onClick={() => setLang('kk')}
        className={[
          'flex min-h-7 items-center justify-center rounded-full px-2.5 transition-colors',
          lang === 'kk' ? 'bg-white/30 text-white shadow-sm' : 'text-white/60',
        ].join(' ')}
      >
        {t('lang_kk')}
      </button>
      <button
        type="button"
        onClick={() => setLang('ru')}
        className={[
          'flex min-h-7 items-center justify-center rounded-full px-2.5 transition-colors',
          lang === 'ru' ? 'bg-white/30 text-white shadow-sm' : 'text-white/60',
        ].join(' ')}
      >
        {t('lang_ru')}
      </button>
    </div>
  )
}
