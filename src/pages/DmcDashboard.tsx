import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { backendApi } from '@/lib/api'

export function DmcDashboard() {
  const navigate = useNavigate()
  const [tasks, setTasks] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])

  useEffect(() => {
    const load = async () => {
      const [taskResponse, userResponse] = await Promise.all([
        backendApi.getTasks(),
        backendApi.getUsers(),
      ])
      if (taskResponse.success && Array.isArray(taskResponse.data)) setTasks(taskResponse.data)
      if (userResponse.success && Array.isArray(userResponse.data)) setUsers(userResponse.data)
    }
    load()
  }, [])

  const stats = useMemo(() => {
    const total = tasks.length
    const pending = tasks.filter((t) => t.status === 'Pending').length
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length
    const overdue = tasks.filter((t) => t.status === 'Overdue').length
    const completed = tasks.filter((t) => t.status === 'Completed').length
    return { total, pending, inProgress, overdue, completed }
  }, [tasks])

  const officers = users.filter((u) => u.role === 'officer')

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy">DMC Dashboard</h1>
          <p className="mt-1 text-gray-600">Live operational summary</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/tasks')}>Task List</Button>
          <Button onClick={() => navigate('/tasks/create')}>Create Task</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        <Card className="p-4"><p>Total</p><p className="text-2xl font-bold">{stats.total}</p></Card>
        <Card className="p-4"><p>Pending</p><p className="text-2xl font-bold text-amber-600">{stats.pending}</p></Card>
        <Card className="p-4"><p>In Progress</p><p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p></Card>
        <Card className="p-4"><p>Completed</p><p className="text-2xl font-bold text-green-600">{stats.completed}</p></Card>
        <Card className="p-4"><p>Overdue</p><p className="text-2xl font-bold text-red-600">{stats.overdue}</p></Card>
      </div>

      <Card className="p-5">
        <h2 className="mb-3 text-lg font-bold text-navy">Officer Allocation</h2>
        <p className="mb-3 text-sm text-slate-600">Total Officers: {officers.length}</p>
        {officers.length === 0 ? (
          <p className="text-gray-500">No officers available in backend.</p>
        ) : (
          <div className="space-y-2">
            {officers.map((officer) => (
              <div key={officer.id} className="rounded-md border border-slate-200 p-3">
                <p className="font-semibold text-navy">{officer.name}</p>
                <p className="text-xs text-slate-500">{officer.designation} • {officer.email}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
