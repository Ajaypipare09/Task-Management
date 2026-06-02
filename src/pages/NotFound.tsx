import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'

export function NotFound() {
  const navigate = useNavigate()
  const { t } = useI18n()

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center space-y-6">
        <div className="text-9xl font-bold text-navy">404</div>
        <h1 className="text-4xl font-bold text-gray-900">{t('pageNotFound')}</h1>
        <p className="text-lg text-gray-600 max-w-md mx-auto">
          {t('pageNotFoundDesc')}
        </p>
        <div className="flex gap-4 justify-center">
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
          >
            {t('goBack')}
          </Button>
          <Button
            onClick={() => navigate('/tasks')}
            className="bg-navy hover:bg-navy/90"
          >
            {t('goDashboard')}
          </Button>
        </div>
      </div>
    </div>
  )
}
