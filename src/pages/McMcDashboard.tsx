import React, { useEffect, useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { backendApi } from '@/lib/api'

export function McMcDashboard() {
  const [tasks, setTasks] = useState<any[]>([])

  useEffect(() => {
    const load = async () => {
      const response = await backendApi.getTasks()
      if (response.success && Array.isArray(response.data)) setTasks(response.data)
    }
    load()
  }, [])

  const metrics = useMemo(() => {
    const total = tasks.length
    const active = tasks.filter((t) => t.status !== 'Completed').length
    const completed = tasks.filter((t) => t.status === 'Completed').length
    const overdue = tasks.filter((t) => t.status === 'Overdue').length
    return {
      total,
      active,
      completed,
      overdue,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    }
  }, [tasks])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-navy">Command Dashboard</h1>
        <p className="mt-1 text-gray-600">Executive view from backend data</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card className="p-6"><p>Total Tasks</p><p className="text-4xl font-bold">{metrics.total}</p></Card>
        <Card className="p-6"><p>Active Tasks</p><p className="text-4xl font-bold text-blue-600">{metrics.active}</p></Card>
        <Card className="p-6"><p>Overdue</p><p className="text-4xl font-bold text-red-600">{metrics.overdue}</p></Card>
        <Card className="p-6"><p>Completion</p><p className="text-4xl font-bold text-green-600">{metrics.completionRate}%</p></Card>
      </div>
    </div>
  )
}
