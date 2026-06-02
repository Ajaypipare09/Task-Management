import { useEffect, useMemo, useState } from 'react'
import { Building2, Clock3, ShieldCheck, BellRing, RotateCcw, Save } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'

type SettingsForm = {
  organizationName: string
  organizationCode: string
  supportEmail: string
  officeStartTime: string
  officeEndTime: string
  timezone: string
  autoEscalationEnabled: boolean
  escalationLevel1Days: number
  escalationLevel2Days: number
  escalationLevel3Days: number
  allowEmailNotifications: boolean
  allowSmsNotifications: boolean
  allowPushNotifications: boolean
  dailyDigestTime: string
  sessionTimeoutMinutes: number
  passwordExpiryDays: number
  mfaRequiredForAdmins: boolean
}

const SETTINGS_STORAGE_KEY = 'task-management-system-settings'

const defaultSettings: SettingsForm = {
  organizationName: 'Pimpri Chinchwad Municipal Corporation',
  organizationCode: 'PCMC',
  supportEmail: 'support@pcmcindia.gov.in',
  officeStartTime: '09:30',
  officeEndTime: '18:30',
  timezone: 'Asia/Kolkata',
  autoEscalationEnabled: true,
  escalationLevel1Days: 2,
  escalationLevel2Days: 5,
  escalationLevel3Days: 10,
  allowEmailNotifications: true,
  allowSmsNotifications: false,
  allowPushNotifications: true,
  dailyDigestTime: '18:00',
  sessionTimeoutMinutes: 30,
  passwordExpiryDays: 90,
  mfaRequiredForAdmins: true,
}

export function SystemSettings() {
  const { t, language } = useI18n()
  const [form, setForm] = useState<SettingsForm>(defaultSettings)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
      if (!stored) return
      const parsed = JSON.parse(stored)
      setForm({ ...defaultSettings, ...parsed })
    } catch {
      setError('Unable to read previously saved settings.')
    }
  }, [])

  const statusText = useMemo(() => {
    if (error) return error
    if (message) return message
    return ''
  }, [error, message])

  const setField = <K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const saveSettings = async () => {
    setIsSaving(true)
    setError('')
    setMessage('')
    try {
      if (!form.organizationName.trim() || !form.organizationCode.trim()) {
        setError('Organization name and code are required.')
        setIsSaving(false)
        return
      }
      if (form.escalationLevel1Days > form.escalationLevel2Days || form.escalationLevel2Days > form.escalationLevel3Days) {
        setError('Escalation levels must be in increasing order (L1 <= L2 <= L3).')
        setIsSaving(false)
        return
      }
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(form))
      setMessage('System settings saved successfully.')
    } catch {
      setError('Failed to save settings.')
    } finally {
      setIsSaving(false)
    }
  }

  const resetDefaults = () => {
    setForm(defaultSettings)
    setError('')
    setMessage('Default settings loaded. Click Save to apply.')
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy">{t('systemSettings')}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {language === 'mr'
              ? 'प्रणालीतील मुख्य कार्यनीती, अलर्ट आणि सुरक्षितता सेटिंग्ज नियंत्रित करा.'
              : 'Control platform-level policy, alerting, and security settings.'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={resetDefaults}>
            <RotateCcw size={16} />
            Reset
          </Button>
          <Button
            onClick={saveSettings}
            disabled={isSaving}
            className="border-jira-blue bg-jira-blue text-white hover:bg-blue-700"
          >
            <Save size={16} />
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>

      {statusText && (
        <div
          className={`rounded-md border p-3 text-sm ${
            error
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-green-200 bg-green-50 text-green-700'
          }`}
        >
          {statusText}
        </div>
      )}

      <Card className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <Building2 size={18} className="text-jira-blue" />
          <h2 className="text-lg font-bold text-navy">Organization Setup</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Organization Name</label>
            <Input
              value={form.organizationName}
              onChange={(e) => setField('organizationName', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Organization Code</label>
            <Input
              value={form.organizationCode}
              onChange={(e) => setField('organizationCode', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Support Email</label>
            <Input
              type="email"
              value={form.supportEmail}
              onChange={(e) => setField('supportEmail', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Timezone</label>
            <Input value={form.timezone} onChange={(e) => setField('timezone', e.target.value)} />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <Clock3 size={18} className="text-jira-blue" />
          <h2 className="text-lg font-bold text-navy">Workflow Policy</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Office Start Time</label>
            <Input
              type="time"
              value={form.officeStartTime}
              onChange={(e) => setField('officeStartTime', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Office End Time</label>
            <Input
              type="time"
              value={form.officeEndTime}
              onChange={(e) => setField('officeEndTime', e.target.value)}
            />
          </div>
          <div className="md:col-span-2 rounded-md border border-slate-200 bg-slate-50 p-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.autoEscalationEnabled}
                onChange={(e) => setField('autoEscalationEnabled', e.target.checked)}
              />
              Enable automatic escalations
            </label>
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Escalation L1 (days)</label>
            <Input
              type="number"
              min={1}
              value={form.escalationLevel1Days}
              onChange={(e) => setField('escalationLevel1Days', Number(e.target.value || 0))}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Escalation L2 (days)</label>
            <Input
              type="number"
              min={1}
              value={form.escalationLevel2Days}
              onChange={(e) => setField('escalationLevel2Days', Number(e.target.value || 0))}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Escalation L3 (days)</label>
            <Input
              type="number"
              min={1}
              value={form.escalationLevel3Days}
              onChange={(e) => setField('escalationLevel3Days', Number(e.target.value || 0))}
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <BellRing size={18} className="text-jira-blue" />
          <h2 className="text-lg font-bold text-navy">Notification Settings</h2>
        </div>
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={form.allowEmailNotifications}
              onChange={(e) => setField('allowEmailNotifications', e.target.checked)}
            />
            Email notifications
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={form.allowSmsNotifications}
              onChange={(e) => setField('allowSmsNotifications', e.target.checked)}
            />
            SMS notifications
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={form.allowPushNotifications}
              onChange={(e) => setField('allowPushNotifications', e.target.checked)}
            />
            In-app push notifications
          </label>
          <div className="max-w-sm">
            <label className="mb-1 block text-sm font-semibold text-slate-700">Daily Digest Time</label>
            <Input
              type="time"
              value={form.dailyDigestTime}
              onChange={(e) => setField('dailyDigestTime', e.target.value)}
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck size={18} className="text-jira-blue" />
          <h2 className="text-lg font-bold text-navy">Security Controls</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Session Timeout (minutes)</label>
            <Input
              type="number"
              min={5}
              value={form.sessionTimeoutMinutes}
              onChange={(e) => setField('sessionTimeoutMinutes', Number(e.target.value || 0))}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Password Expiry (days)</label>
            <Input
              type="number"
              min={30}
              value={form.passwordExpiryDays}
              onChange={(e) => setField('passwordExpiryDays', Number(e.target.value || 0))}
            />
          </div>
          <div className="md:col-span-2 rounded-md border border-slate-200 bg-slate-50 p-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.mfaRequiredForAdmins}
                onChange={(e) => setField('mfaRequiredForAdmins', e.target.checked)}
              />
              Enforce MFA for admin accounts
            </label>
          </div>
        </div>
      </Card>
    </div>
  )
}
