import { useEffect, useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { backendApi } from '@/lib/api'

export function Escalations() {
  const [tasks, setTasks] = useState<any[]>([])

  useEffect(() => {
    const load = async () => {
      const response = await backendApi.getTasks()
      if (response.success && Array.isArray(response.data)) setTasks(response.data)
    }
    load()
  }, [])

  const escalatedTasks = useMemo(
    () =>
      tasks
        .filter((task) => task.status === 'Overdue')
        .map((task) => {
          const daysOverdue = Math.max(
            1,
            Math.ceil(
              (new Date().getTime() - new Date(task.deadline).getTime()) / (1000 * 60 * 60 * 24)
            )
          )
          const level = daysOverdue <= 2 ? 'L1' : daysOverdue <= 5 ? 'L2' : 'L3'
          return { ...task, daysOverdue, level }
        })
        .sort((a, b) => b.daysOverdue - a.daysOverdue),
    [tasks]
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-navy">Escalation Alerts</h1>
        <p className="mt-1 text-gray-600">Live overdue tasks from backend</p>
      </div>

      <Card className="p-5">
        <h2 className="mb-4 text-lg font-bold text-navy">Active Escalations ({escalatedTasks.length})</h2>
        {escalatedTasks.length === 0 ? (
          <p className="text-gray-500">No overdue tasks found.</p>
        ) : (
          <div className="space-y-3">
            {escalatedTasks.map((task) => (
              <div key={task.id} className="rounded-md border border-slate-200 p-4">
                <p className="font-semibold text-navy">{task.title}</p>
                <p className="text-xs text-slate-500">
                  {task.id} • {task.level} • {task.daysOverdue} day(s) overdue
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
