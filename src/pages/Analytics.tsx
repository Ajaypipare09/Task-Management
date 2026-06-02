import React, { useEffect, useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { backendApi } from '@/lib/api'

export function Analytics() {
  const [tasks, setTasks] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setIsLoading(true)
      const response = await backendApi.getTasks()
      if (response.success && Array.isArray(response.data)) {
        setTasks(response.data)
      } else {
        setTasks([])
      }
      setIsLoading(false)
    }
    load()
  }, [])

  const metrics = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((t) => t.status === 'Completed').length
    const overdue = tasks.filter((t) => t.status === 'Overdue').length
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length
    return {
      total,
      completed,
      overdue,
      inProgress,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      overdueRate: total > 0 ? Math.round((overdue / total) * 100) : 0,
    }
  }, [tasks])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-navy">Performance Analytics</h1>
        <p className="mt-1 text-gray-600">Live metrics from backend task data</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card className="p-6">
          <p className="text-sm font-semibold text-gray-600">Total Tasks</p>
          <p className="mt-2 text-4xl font-bold text-navy">{metrics.total}</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm font-semibold text-gray-600">Completed</p>
          <p className="mt-2 text-4xl font-bold text-green-600">{metrics.completed}</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm font-semibold text-gray-600">In Progress</p>
          <p className="mt-2 text-4xl font-bold text-blue-600">{metrics.inProgress}</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm font-semibold text-gray-600">Overdue</p>
          <p className="mt-2 text-4xl font-bold text-red-600">{metrics.overdue}</p>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="mb-4 text-lg font-bold text-navy">Rates</h2>
        {isLoading ? (
          <p className="text-gray-500">Loading...</p>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-700">Completion Rate: {metrics.completionRate}%</p>
            <p className="text-sm text-gray-700">Overdue Rate: {metrics.overdueRate}%</p>
          </div>
        )}
      </Card>
    </div>
  )
}
