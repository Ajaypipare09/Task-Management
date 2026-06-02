import { useMemo, useState } from 'react'
import { KeyRound, Save, UserCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useAuthStore } from '@/lib/store'
import { backendApi } from '@/lib/api'
import { useI18n, labelFor } from '@/lib/i18n'

type ProfileForm = {
  name: string
  email: string
  designation: string
  department: string
  phone: string
  assignedZones: string
}

type PasswordForm = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export function ProfileSettings() {
  const { t, language } = useI18n()
  const { user, login } = useAuthStore()
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  const [profileForm, setProfileForm] = useState<ProfileForm>({
    name: user?.name || '',
    email: user?.email || '',
    designation: user?.designation || '',
    department: user?.department || '',
    phone: '',
    assignedZones: (user?.assignedZones || []).join(', '),
  })

  const [passwordForm, setPasswordForm] = useState<PasswordForm>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const roleLabel = useMemo(() => {
    const roleMap: Record<string, string> = {
      admin: 'System Administrator',
      mc: 'Municipal Commissioner',
      amc: 'Additional Municipal Commissioner',
      dmc: 'Deputy Municipal Commissioner',
      officer: 'Officer',
    }
    return labelFor(language, roleMap[user?.role || ''] || user?.role || '')
  }, [language, user?.role])

  const onProfileSave = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!user?.id) {
      setError('User not found. Please login again.')
      return
    }
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      setError('Name and email are required.')
      return
    }

    setSavingProfile(true)
    try {
      const payload = {
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        designation: profileForm.designation.trim(),
        department: profileForm.department.trim(),
        phone: profileForm.phone.trim() || undefined,
        assignedZones: profileForm.assignedZones
          .split(',')
          .map((zone) => zone.trim())
          .filter(Boolean),
      }
      const response = await backendApi.updateUser(user.id, payload)

      if (!response.success) {
        setError(response.error || 'Failed to update profile.')
        return
      }

      const mergedUser = {
        ...user,
        ...payload,
        ...(response.data || {}),
        id: String(response.data?.id ?? user.id),
      }
      login(mergedUser)
      setSuccess('Profile updated successfully.')
    } catch (err: any) {
      setError(err.message || 'Failed to update profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  const onPasswordSave = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (
      !passwordForm.currentPassword.trim() ||
      !passwordForm.newPassword.trim() ||
      !passwordForm.confirmPassword.trim()
    ) {
      setError('Please fill all password fields.')
      return
    }
    if (passwordForm.newPassword.length < 6) {
      setError('New password must be at least 6 characters.')
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }

    setSavingPassword(true)
    try {
      // Placeholder until backend auth/password endpoint is available.
      await new Promise((resolve) => setTimeout(resolve, 500))
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
      setSuccess('Password update request accepted.')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold text-navy">{t('profileSettings')}</h1>
        <p className="mt-2 text-slate-600">Manage your profile details and account security.</p>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}
      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-green-700">{success}</div>
      )}

      <Card className="p-6">
        <div className="mb-5 flex items-center gap-3">
          <UserCircle2 size={22} className="text-jira-blue" />
          <div>
            <h2 className="text-lg font-bold text-navy">Profile Information</h2>
            <p className="text-sm text-slate-500">Update your personal details used across the app.</p>
          </div>
        </div>

        <form onSubmit={onProfileSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">{t('name')}</label>
              <Input
                value={profileForm.name}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Enter full name"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">{t('email')}</label>
              <Input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="example@pcmcindia.gov.in"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">{t('designation')}</label>
              <Input
                value={profileForm.designation}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, designation: e.target.value }))}
                placeholder="Enter designation"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">{t('department')}</label>
              <Input
                value={profileForm.department}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, department: e.target.value }))}
                placeholder="Enter department"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">Phone</label>
              <Input
                value={profileForm.phone}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="10-digit mobile number"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">Assigned Zones</label>
              <Input
                value={profileForm.assignedZones}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, assignedZones: e.target.value }))}
                placeholder="Pimpri, Chinchwad"
              />
            </div>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
            <span className="font-semibold text-slate-700">Role:</span> {roleLabel || '-'}
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={savingProfile}
              className="border-jira-blue bg-jira-blue text-white hover:bg-blue-700"
            >
              <Save size={16} />
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Card>

      <Card className="p-6">
        <div className="mb-5 flex items-center gap-3">
          <KeyRound size={22} className="text-amber-govt" />
          <div>
            <h2 className="text-lg font-bold text-navy">{t('changePassword')}</h2>
            <p className="text-sm text-slate-500">Set a new password for your account.</p>
          </div>
        </div>

        <form onSubmit={onPasswordSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">Current Password</label>
              <Input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
                placeholder="********"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">New Password</label>
              <Input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                placeholder="At least 6 characters"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">Confirm Password</label>
              <Input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
                placeholder="Re-enter new password"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={savingPassword} variant="outline">
              {savingPassword ? 'Updating...' : 'Update Password'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
