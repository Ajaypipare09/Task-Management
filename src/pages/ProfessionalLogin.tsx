import { useState } from 'react'
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Building } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useI18n } from '@/lib/i18n'
import { backendApi } from '@/lib/api'
import { mockUsers } from '@/lib/mockData'
import { useAuthStore } from '@/lib/store'
import type { UserRole } from '@/types'

const ROLES: { value: UserRole; label: string; marathiLabel: string }[] = [
  { value: 'admin', label: 'Admin', marathiLabel: 'प्रशासक' },
  { value: 'mc', label: 'MC', marathiLabel: 'न.पा.आयुक्त' },
  { value: 'amc', label: 'AMC', marathiLabel: 'अ.म.न.पा.आयुक्त' },
  { value: 'dmc', label: 'DMC', marathiLabel: 'उ.पा.न.पा.आयुक्त' },
  { value: 'officer', label: 'Officer', marathiLabel: 'अधिकारी' },
]

const normalizeRole = (role: string | undefined | null) =>
  String(role || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')

export function ProfessionalLogin() {
  const [selectedRole, setSelectedRole] = useState<UserRole>('dmc')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [capsLockOn, setCapsLockOn] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuthStore()
  const { t, language } = useI18n()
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
        setError(language === 'mr' ? 'पासवर्ड आवश्यक है।' : 'Password is required.')
        setIsLoading(false)
        return
      }

      if (!user) {
        setError(language === 'mr' ? 'निवडले गया उपयोगकर्ता नाही। कृपया भूमिका/ईमेल जांच करा।' : 'User not found for selected role. Please check role/email.')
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
      setError(err.message || (language === 'mr' ? 'लॉग इन विफैल' : 'Login failed'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50">
      <div className="mx-auto grid min-h-screen w-full max-w-7xl grid-cols-1 items-stretch lg:grid-cols-2">
        {/* Left Section - Government Branding */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-700/30 blur-2xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-blue-600/20 blur-2xl" />

          <div className="relative z-10">
            <div className="mb-8 flex items-center gap-4">
              <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
                <Building className="h-8 w-8 text-yellow-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-wide flex items-center gap-2">
                  <ShieldCheck className="h-8 w-8 text-yellow-400" />
                  पिं.चिं.म.न.पा. दैनंदिन
                </h1>
                <p className="text-lg text-blue-100 font-medium">
                  {language === 'mr' ? 'सुरक्षित कार्य व्यवस्थापन प्रणाली' : 'Official Task Management Access'}
                </p>
              </div>
            </div>

            <h2 className="max-w-lg text-2xl font-bold leading-tight mb-6">
              {language === 'mr' 
                ? 'सरकारी प्रशासकीन दैनंदिन कार्य व्यवस्थापन प्रणाली।'
                : 'Centralized governance dashboard for daily civic operations.'
              }
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-blue-100 mb-8">
              {language === 'mr'
                ? 'अधिकृत कर्मचारियों को सुरक्षित रूप से कार्य सौंप, निगरानी और एस्केलेशन कर सकते हैं।'
                : 'Authorized personnel can securely assign, monitor, and escalate tasks with role-based controls and audit-friendly workflows.'
              }
            </p>

            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm p-4">
                <Building className="h-6 w-6 text-yellow-400 mb-2" />
                <p className="text-blue-100 font-semibold">{language === 'mr' ? 'सुरक्षिता' : 'Security'}</p>
                <p className="text-white mt-1">{language === 'mr' ? 'भूमिका-आधारित पहुंच' : 'Role-based access'}</p>
              </div>
              <div className="rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm p-4">
                <div className="h-6 w-6 bg-yellow-400 rounded-full mb-2 animate-pulse" />
                <p className="text-blue-100 font-semibold">{language === 'mr' ? 'निगरानी' : 'Monitoring'}</p>
                <p className="text-white mt-1">{language === 'mr' ? 'लाइव कार्य स्थिति' : 'Live task status'}</p>
              </div>
              <div className="rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm p-4">
                <div className="h-6 w-6 bg-green-400 rounded-full mb-2" />
                <p className="text-blue-100 font-semibold">{language === 'mr' ? 'शासन' : 'Governance'}</p>
                <p className="text-white mt-1">{language === 'mr' ? 'एस्केलेशन मैट्रिक्स' : 'Escalation matrix'}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Right Section - Login Form */}
        <section className="flex items-center justify-center p-4 sm:p-8 lg:p-12">
          <div className="w-full max-w-md">
            <div className="mb-6 flex justify-end">
              <LanguageSwitcher />
            </div>

            <Card className="border-0 shadow-2xl bg-white/95 backdrop-blur-sm p-8">
              <div className="mb-8 text-center">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
                    <Building className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">
                      {language === 'mr' ? 'कार्य व्यवस्थापन प्रणाली' : 'Task Management'}
                    </p>
                    <p className="text-sm text-gray-600 font-medium">
                      {language === 'mr' ? 'पिं.चिं.म.न.पा. दैनंदिन' : 'Pimpri Chinchwad Municipal Corporation'}
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <label className="mb-3 block text-sm font-semibold text-gray-700">
                    {language === 'mr' ? 'आपली भूमिका निवडा' : 'Role'}
                  </label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 font-medium"
                  >
                    {ROLES.map((role) => (
                      <option key={role.value} value={role.value}>
                        {language === 'mr' ? role.marathiLabel : role.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-3 block text-sm font-semibold text-gray-700">
                    {language === 'mr' ? 'ईमेल' : 'Email'}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-4 text-gray-400" size={20} />
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder={language === 'mr' ? 'example@pcmcindia.gov.in' : 'example@pcmcindia.gov.in'}
                      className="w-full rounded-xl border border-gray-300 py-3 pl-12 pr-4 text-base focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-3 block text-sm font-semibold text-gray-700">
                    {language === 'mr' ? 'पासवर्ड' : 'Password'}
                  </label>
                  <div className="relative">
                    <LockKeyhole className="absolute left-4 top-4 text-gray-400" size={20} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      onKeyUp={(event) => setCapsLockOn(event.getModifierState('CapsLock'))}
                      placeholder="********"
                      className="w-full rounded-xl border border-gray-300 py-3 pl-12 pr-14 text-base focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute right-4 top-4 text-gray-500 hover:text-gray-700 transition-colors"
                      aria-label={showPassword ? (language === 'mr' ? 'पासवर्ड छुपाए' : 'Hide password') : (language === 'mr' ? 'पासवर्ड दाखाए' : 'Show password')}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  {capsLockOn && (
                    <p className="mt-2 text-sm font-medium text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
                      {language === 'mr' ? 'Caps Lock चालू है।' : 'Caps Lock is ON.'}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 py-3 text-base font-semibold rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      {language === 'mr' ? 'लॉग इन हो रहा है...' : 'Signing in...'}
                    </span>
                  ) : (
                    <span className="flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5 mr-2" />
                      {language === 'mr' ? 'लॉग इन करा' : t('signIn')}
                    </span>
                  )}
                </Button>

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 mt-4">
                    {error}
                  </div>
                )}

                <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700 mt-4">
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse mr-2"></div>
                    {language === 'mr' ? 'डेमो मोड सक्रिय' : 'Demo mode is active.'}
                  </div>
                  {language === 'mr' 
                    ? 'निवडलेल्या भूमिका निवडा चुने, कोणताही ईमेल और पासवर्ड डाला।'
                    : 'Select role, use any valid-looking email, and enter password.'
                  }
                </div>
              </form>
            </Card>
          </div>
        </section>
      </div>
    </div>
  )
}
