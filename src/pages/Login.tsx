import { useState } from 'react'
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useI18n } from '@/lib/i18n'
import { backendApi } from '@/lib/api'
import { mockUsers } from '@/lib/mockData'
import { useAuthStore } from '@/lib/store'
import type { UserRole } from '@/types'

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'admin', label: 'Admin' },
  { value: 'mc', label: 'MC' },
  { value: 'amc', label: 'AMC' },
  { value: 'dmc', label: 'DMC' },
  { value: 'officer', label: 'Officer' },
]

const normalizeRole = (role: string | undefined | null) =>
  String(role || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')

export function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<UserRole>('dmc')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [capsLockOn, setCapsLockOn] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuthStore()
  const { t } = useI18n()
  const navigate = useNavigate()

  const homeRouteForRole = (_role: UserRole) => '/tasks'

  const fallbackUserByRoleOrEmail = (role: UserRole, inputEmail: string) => {
    const normalizedEmail = inputEmail.trim().toLowerCase()
    const users = Object.values(mockUsers)

    if (normalizedEmail) {
      const emailMatch = users.find(
        (u) => String(u.email).toLowerCase() === normalizedEmail && u.role === role
      )
      if (emailMatch) return emailMatch
    }

    return users.find((u) => u.role === role) || null
  }

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const selectedRoleNormalized = String(selectedRole).toLowerCase()
      let user: any = null

      const byRole = await backendApi.getUsersByRole(selectedRole)
      if (byRole.success && Array.isArray(byRole.data) && byRole.data.length > 0) {
        if (email.trim()) {
          const emailFromRole = byRole.data.find(
            (u: any) => String(u.email || '').toLowerCase() === email.trim().toLowerCase()
          )
          user = emailFromRole || byRole.data[0]
        } else {
          user = byRole.data[0]
        }
      }

      if (!user && email.trim()) {
        const byEmail = await backendApi.getUserByEmail(email.trim())
        if (byEmail.success && byEmail.data) {
          const emailRole = String(byEmail.data.role || '').toLowerCase()
          if (emailRole === selectedRoleNormalized) {
            user = byEmail.data
          }
        }
      }

      const selectedRoleTemplate = fallbackUserByRoleOrEmail(selectedRole, '')
      const userRole = normalizeRole(user?.role)
      if (!user || userRole !== selectedRoleNormalized) {
        user = selectedRoleTemplate
      }

      if (password.trim().length === 0) {
        setError('Password is required.')
        setIsLoading(false)
        return
      }

      if (!user) {
        setError('User not found for selected role. Please check role/email.')
        setIsLoading(false)
        return
      }

      const finalUser = {
        ...(selectedRoleTemplate || {}),
        ...user,
        role: selectedRole,
      }

      login(finalUser)
      navigate(homeRouteForRole(finalUser.role))
    } catch (err: any) {
      setError(err.message || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F3F6FB]">
      <div className="mx-auto grid min-h-screen w-full max-w-7xl grid-cols-1 items-stretch lg:grid-cols-2">
        <section className="relative hidden overflow-hidden bg-[#0F2A4A] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#1D4E89]/30 blur-2xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#BF8F00]/20 blur-2xl" />

          <div className="relative">
            <div className="mb-8 flex items-center gap-3">
              <div className="rounded-xl bg-white/10 p-3">
                <ShieldCheck className="h-7 w-7 text-[#FFD166]" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-wide">PCMC Secure Portal</h1>
                <p className="text-sm text-blue-100">Official Task Management Access</p>
              </div>
            </div>

            <h2 className="max-w-lg text-4xl font-extrabold leading-tight">
              Centralized governance dashboard for daily civic operations.
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-blue-100">
              Authorized personnel can securely assign, monitor, and escalate tasks with role-based
              controls and audit-friendly workflows.
            </p>
          </div>

          <div className="relative grid grid-cols-3 gap-3 text-xs">
            <div className="rounded-lg border border-white/15 bg-white/5 p-3">
              <p className="text-blue-100">Security</p>
              <p className="mt-1 font-semibold">Role-based access</p>
            </div>
            <div className="rounded-lg border border-white/15 bg-white/5 p-3">
              <p className="text-blue-100">Monitoring</p>
              <p className="mt-1 font-semibold">Live task status</p>
            </div>
            <div className="rounded-lg border border-white/15 bg-white/5 p-3">
                <p className="text-blue-100">Governance</p>
                <p className="mt-1 font-semibold">Escalation matrix</p>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md">
            <div className="mb-4 flex justify-end">
              <LanguageSwitcher />
            </div>

            <Card className="border-slate-200 p-6 shadow-lg sm:p-8">
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  पिंपरी चिंचवड महानगरपालिका
                </p>
                <h1 className="mt-2 text-2xl font-bold text-navy marathi-text">{t('signIn')}</h1>
                <p className="mt-1 text-sm text-slate-500">सरकारी अधिकृत उपयोग</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700 marathi-text">भूमिका</label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm focus:border-jira-blue focus:outline-none font-medium"
                  >
                    {ROLES.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700 marathi-text">{t('email')}</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="example@pcmcindia.gov.in"
                      className="w-full rounded-md border border-slate-300 py-2.5 pl-10 pr-4 text-sm focus:border-jira-blue focus:outline-none font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700 marathi-text">{t('password')}</label>
                  <div className="relative">
                    <LockKeyhole className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      onKeyUp={(event) => setCapsLockOn(event.getModifierState('CapsLock'))}
                      placeholder="********"
                      className="w-full rounded-md border border-slate-300 py-2.5 pl-10 pr-12 text-sm focus:border-jira-blue focus:outline-none font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-700"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {capsLockOn && (
                    <p className="mt-1 text-xs font-medium text-amber-700 marathi-text">Caps Lock चालू है।</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full border-jira-blue bg-jira-blue py-2.5 text-white hover:bg-blue-700"
                >
                  {isLoading ? 'Signing in...' : t('signIn')}
                </Button>

                {error && (
                  <div className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    {error}
                  </div>
                )}

                <div className="rounded-md border border-blue-100 bg-blue-50 p-3 text-xs text-blue-700">
                  Secure demo mode is active. Select role, use any valid-looking email, and enter password.
                </div>
              </form>
            </Card>
          </div>
        </section>
      </div>
    </div>
  )
}
