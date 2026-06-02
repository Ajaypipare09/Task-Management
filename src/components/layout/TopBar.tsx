import { useState } from 'react'
import { Bell, ChevronDown, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useI18n, labelFor } from '@/lib/i18n'
import { useAuthStore } from '@/lib/store'

interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'error' | 'success'
  timestamp: string
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    title: 'Task Overdue',
    message: 'Pothole Repair task is overdue by 2 days',
    type: 'error',
    timestamp: '5 minutes ago',
  },
  {
    id: '2',
    title: 'Task Assigned',
    message: 'New task: Water Leak Investigation assigned to you',
    type: 'info',
    timestamp: '2 hours ago',
  },
  {
    id: '3',
    title: 'Task Completed',
    message: 'Street Cleaning Campaign marked as completed',
    type: 'success',
    timestamp: '1 day ago',
  },
]

export function TopBar() {
  const { user, logout } = useAuthStore()
  const { t, language } = useI18n()
  const navigate = useNavigate()
  const [notificationCount] = useState(3)

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'error':
        return 'bg-red-500'
      case 'warning':
        return 'bg-orange-500'
      case 'success':
        return 'bg-green-500'
      default:
        return 'bg-blue-500'
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-6 py-4 shadow-sm backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-normal text-navy">{t('appName')}</h1>
          <p className="text-sm text-slate-500">{t('appSubtitle')}</p>
        </div>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="relative rounded-lg p-2 transition-colors hover:bg-slate-100">
                <Bell size={20} className="text-slate-700" />
                {notificationCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center p-0 text-xs"
                  >
                    {notificationCount}
                  </Badge>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>
                <span className="text-sm font-semibold">{t('notifications')}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="max-h-96 overflow-y-auto">
                {mockNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="border-b px-3 py-3 last:border-b-0 hover:bg-slate-50"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1 h-2.5 w-2.5 rounded-full ${getNotificationColor(
                          notification.type
                        )}`}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-900">
                          {notification.title}
                        </p>
                        <p className="text-xs text-slate-600">{notification.message}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {notification.timestamp}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="justify-center text-center text-xs font-medium text-blue-600">
                {t('viewAllNotifications')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-lg px-3 py-2 transition-colors hover:bg-slate-100">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-sm font-medium text-slate-900">{user?.name}</p>
                  <p className="text-xs text-slate-500">
                    {labelFor(language, user?.designation)}
                  </p>
                </div>
                <ChevronDown size={16} className="text-slate-500" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div>
                  <p className="text-sm font-semibold">{user?.name}</p>
                  <p className="text-xs text-slate-500">
                    {labelFor(language, user?.designation)}
                  </p>
                  <p className="text-xs text-slate-400">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/profile/settings')}>
                <span className="text-sm">{t('profileSettings')}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/profile/settings')}>
                <span className="text-sm">{t('changePassword')}</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-red-600">
                <LogOut size={16} className="mr-2" />
                <span className="text-sm">{t('logout')}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
