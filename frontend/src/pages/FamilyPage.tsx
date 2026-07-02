import { useT } from '../lib/i18n'

export default function FamilyPage() {
  const t = useT()

  return (
    <div className="flex flex-1 flex-col px-5 py-6">
      <h1 className="text-2xl font-extrabold text-[#0F2A5F]">{t('page_family_title')}</h1>
      <div className="flex flex-1 items-center justify-center text-xl text-[#0F2A5F]/40">
        {t('placeholder_body')}
      </div>
    </div>
  )
}
