import React from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { useAuthStore } from '@/lib/store'
import { LoginPage } from '@/pages/Login'
import { ProfessionalLogin } from '@/pages/ProfessionalLogin'
import { NotFound } from '@/pages/NotFound'
import { ProfileSettings } from '@/pages/ProfileSettings'
import { CreateTask } from '@/pages/CreateTask'
import { TaskDetails } from '@/pages/TaskDetails'
import { TaskList } from '@/pages/TaskList'
import ZoneWardManagement from '@/pages/ZoneWardManagement'
import PerformanceReports from '@/pages/PerformanceReports'
import McAmcDashboard from '@/pages/McAmcDashboard'
import LandingPage from '@/pages/LandingPage'
import RealTimeDashboard from '@/pages/RealTimeDashboard'

interface PrivateRouteProps {
  element: React.ReactElement
  allowedRoles: string[]
}

const normalizeRole = (role: string | undefined | null) =>
  String(role || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')

function PrivateRoute({ element, allowedRoles }: PrivateRouteProps) {
  const { isAuthenticated, user } = useAuthStore()
  const userRole = normalizeRole(user?.role)
  const normalizedAllowed = allowedRoles.map(normalizeRole)

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  if (!normalizedAllowed.includes(userRole)) {
    return <Navigate to="/not-found" replace />
  }

  return <AppLayout>{element}</AppLayout>
}

function App() {
  const { isAuthenticated, user } = useAuthStore()
  const normalizedRole = normalizeRole(user?.role)
  const homeRoute = normalizedRole ? '/tasks' : '/login'
  const allRoles = ['admin', 'mc', 'amc', 'dmc', 'officer']

  const legacyPaths = [
    '/dmc/dashboard',
    '/officer/dashboard',
    '/mc/dashboard',
    '/amc/dashboard',
    '/admin/dashboard',
    '/admin/master-data',
    '/admin/users',
    '/admin/settings',
    '/escalations',
    '/analytics',
    '/reports',
  ]

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<LandingPage />}
        />
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to={homeRoute} replace /> : <ProfessionalLogin />
          }
        />
        <Route
          path="/login-classic"
          element={
            isAuthenticated ? <Navigate to={homeRoute} replace /> : <LoginPage />
          }
        />

        <Route
          path="/tasks"
          element={
            <PrivateRoute element={<TaskList />} allowedRoles={allRoles} />
          }
        />
        <Route
          path="/tasks/create"
          element={
            <PrivateRoute element={<CreateTask />} allowedRoles={allRoles} />
          }
        />
        <Route
          path="/tasks/:id"
          element={
            <PrivateRoute element={<TaskDetails />} allowedRoles={allRoles} />
          }
        />
        <Route
          path="/profile/settings"
          element={
            <PrivateRoute element={<ProfileSettings />} allowedRoles={allRoles} />
          }
        />
        <Route
          path="/zone-ward-management"
          element={
            <PrivateRoute element={<ZoneWardManagement />} allowedRoles={['admin']} />
          }
        />
        <Route
          path="/performance-reports"
          element={
            <PrivateRoute element={<PerformanceReports />} allowedRoles={['admin', 'mc', 'amc']} />
          }
        />
        <Route
          path="/mc-amc-dashboard"
          element={
            <PrivateRoute element={<McAmcDashboard />} allowedRoles={['mc', 'amc']} />
          }
        />
        <Route
          path="/real-time-dashboard"
          element={
            <PrivateRoute element={<RealTimeDashboard />} allowedRoles={['admin', 'mc', 'amc']} />
          }
        />

        {legacyPaths.map((path) => (
          <Route key={path} path={path} element={<Navigate to="/tasks" replace />} />
        ))}

        <Route
          path="/"
          element={<Navigate to={isAuthenticated ? homeRoute : '/login'} replace />}
        />

        <Route path="/not-found" element={<NotFound />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
