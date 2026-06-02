import React from 'react'
import { AppAssistant } from '@/components/chat/AppAssistant'
import { useUiStore } from '@/lib/store'
import { AppSidebar } from './AppSidebar'
import { TopBar } from './TopBar'
import { EnhancedTopBar } from './EnhancedTopBar'

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { sidebarOpen } = useUiStore()
  const [useEnhancedUI, setUseEnhancedUI] = React.useState(true)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <AppSidebar />
      <div className={`transition-all duration-300 ${sidebarOpen ? 'md:ml-64' : 'md:ml-20'}`}>
        {useEnhancedUI ? <EnhancedTopBar /> : <TopBar />}
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 gov-body">
            {children}
          </div>
        </main>
      </div>
      <AppAssistant />
    </div>
  )
}
