import { Languages } from 'lucide-react'
import { useI18n } from '@/lib/i18n'

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useI18n()
  const options = [
    { value: 'en' as const, short: 'EN', label: t('english') },
    { value: 'mr' as const, short: 'मर', label: t('marathi') },
  ]

  return (
    <div
      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 p-1 shadow-sm"
      aria-label={t('language')}
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500">
        <Languages size={16} />
      </div>
      {options.map((option) => {
        const isActive = language === option.value
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLanguage(option.value)}
            title={option.label}
            aria-pressed={isActive}
            className={`h-8 min-w-12 rounded-md px-3 text-sm font-bold transition-all ${
              isActive
                ? 'bg-white text-jira-blue shadow-sm ring-1 ring-slate-200'
                : 'text-slate-500 hover:bg-white/80 hover:text-slate-800'
            }`}
          >
            {option.short}
          </button>
        )
      })}
    </div>
  )
}
