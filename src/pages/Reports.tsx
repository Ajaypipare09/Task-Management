import React from 'react'
import { Download, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useI18n } from '@/lib/i18n'

export function Reports() {
  const { t } = useI18n()
  const reports = [
    [t('dailyTaskReport'), t('dailyTaskReportDesc'), t('generatePdf')],
    [t('weeklySummary'), t('weeklySummaryDesc'), t('generatePdf')],
    [t('officerPerformanceReport'), t('officerPerformanceReportDesc'), t('generateExcel')],
    [t('escalationReport'), t('escalationReportDesc'), t('generatePdf')],
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-navy">{t('reportsTitle')}</h1>
        <p className="text-gray-600 mt-1">{t('reportsDesc')}</p>
      </div>

      {/* Report Templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map(([title, description, action]) => (
          <Card key={title} className="p-6">
            <h3 className="text-lg font-bold text-navy mb-2">{title}</h3>
            <p className="text-sm text-gray-600 mb-4">{description}</p>
            <Button className="w-full justify-center gap-2 bg-navy hover:bg-navy/90">
              <Download size={18} />
              {action}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  )
}
