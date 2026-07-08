import { useApp } from '../context/AppContext'
import { useT } from '../lib/i18n'

export default function LangToggle() {
  const { lang, setLang } = useApp()
  const t = useT()

  return (
    <div className="scan-lang-toggle">
      <button
        type="button"
        onClick={() => setLang('kk')}
        className={lang === 'kk' ? 'active' : ''}
      >
        {t('lang_kk')}
      </button>
      <button
        type="button"
        onClick={() => setLang('ru')}
        className={lang === 'ru' ? 'active' : ''}
      >
        {t('lang_ru')}
      </button>
    </div>
  )
}
