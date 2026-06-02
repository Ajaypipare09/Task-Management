import { ClipboardList, LogOut, Menu, PlusCircle, X, BarChart3, MapPin, Users } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { labelFor, useI18n } from '@/lib/i18n'
import { useAuthStore, useUiStore } from '@/lib/store'

export function AppSidebar() {
  const { sidebarOpen, toggleSidebar } = useUiStore()
  const { user, logout } = useAuthStore()
  const { t, language } = useI18n()
  const location = useLocation()

  const menuItems = [
    { label: t('taskList'), path: '/tasks', icon: ClipboardList },
    ...(user?.role === 'officer'
      ? []
      : [{ label: t('createTask'), path: '/tasks/create', icon: PlusCircle }]),
    ...(user?.role === 'admin'
      ? [
          { label: 'Zone & Ward Management', path: '/zone-ward-management', icon: MapPin },
          { label: 'Performance Reports', path: '/performance-reports', icon: BarChart3 }
        ]
      : []),
    ...(user?.role === 'mc' || user?.role === 'amc'
      ? [{ label: 'MC/AMC Dashboard', path: '/mc-amc-dashboard', icon: BarChart3 }]
      : [])
  ]

  const isActive = (path: string) => {
    if (path === '/tasks') return location.pathname.startsWith('/tasks')
    return location.pathname === path
  }

  return (
    <aside
      className={`fixed left-0 top-0 z-40 h-screen bg-[#0F172A] text-white shadow-xl shadow-slate-900/20 transition-all duration-300 ${
        sidebarOpen ? 'w-64' : 'w-20'
      }`}
    >
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        {sidebarOpen && (
          <div>
            <h1 className="text-lg font-bold text-white">{t('appName')}</h1>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white"
          aria-label="Toggle navigation"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto p-4">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            title={item.label}
            className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-4 py-3 transition-colors ${
              isActive(item.path)
                ? 'bg-jira-blue font-semibold text-white shadow-sm'
                : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <item.icon size={19} className="shrink-0" />
            {sidebarOpen && <span>{item.label}</span>}
          </Link>
        ))}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 p-4">
        {sidebarOpen ? (
          <div className="space-y-2 text-xs">
            <div className="truncate font-semibold text-blue-300">{user?.name}</div>
            <div className="text-white/60">{labelFor(language, user?.designation)}</div>
            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="mt-2 w-full border-white/20 bg-white/10 text-xs text-white hover:bg-white/20"
            >
              <LogOut size={14} />
              {t('logout')}
            </Button>
          </div>
        ) : (
          <button
            onClick={logout}
            className="flex w-full justify-center rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white"
            title={t('logout')}
          >
            <LogOut size={18} />
          </button>
        )}
      </div>
    </aside>
  )
}
