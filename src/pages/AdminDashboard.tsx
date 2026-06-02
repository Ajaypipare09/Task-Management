import React, { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { backendApi } from '@/lib/api'
import { mockTaskCategories } from '@/lib/mockData'
import { useNavigate } from 'react-router-dom'

type TabType = 'departments' | 'employees' | 'categories'

export function AdminDashboard() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<TabType>('departments')
  const [departments, setDepartments] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])

  useEffect(() => {
    const load = async () => {
      const [deptRes, userRes, mdRes] = await Promise.all([
        backendApi.getDepartments(),
        backendApi.getUsers(),
        backendApi.getMasterData(),
      ])
      if (deptRes.success && Array.isArray(deptRes.data)) setDepartments(deptRes.data)
      if (userRes.success && Array.isArray(userRes.data)) setUsers(userRes.data)
      if (mdRes.success && Array.isArray(mdRes.data)) {
        const taskCategories = mdRes.data.filter((item: any) => item.category === 'TASK_CATEGORY')
        setCategories(taskCategories.length > 0 ? taskCategories : mockTaskCategories)
      } else {
        setCategories(mockTaskCategories)
      }
    }
    load()
  }, [])

  const tabs = [
    { id: 'departments', label: 'Departments' },
    { id: 'employees', label: 'Employees' },
    { id: 'categories', label: 'Task Categories' },
  ] as const

  const handleAddNew = () => {
    // Centralized create/manage page for current backend capabilities.
    navigate('/admin/master-data')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy">System Administration</h1>
          <p className="mt-1 text-gray-600">Manage live backend master entities</p>
        </div>
        <Button onClick={handleAddNew} className="gap-2 bg-navy text-white hover:bg-navy/90">
          <Plus size={20} />
          Add New
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`border-b-2 px-4 py-3 text-sm font-semibold ${
              activeTab === tab.id
                ? 'border-amber-govt text-amber-govt'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'departments' && (
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-bold text-navy">Departments</h2>
          <div className="space-y-2">
            {departments.length === 0 ? (
              <p className="text-gray-500">No departments found.</p>
            ) : (
              departments.map((dept) => (
                <div key={dept.id} className="flex items-center justify-between rounded-md border border-slate-200 p-3">
                  <div>
                    <p className="font-semibold text-navy">{dept.name}</p>
                    <p className="text-xs text-slate-500">{dept.code}</p>
                  </div>
                  <Badge className={dept.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}>
                    {dept.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {activeTab === 'employees' && (
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-bold text-navy">Employees</h2>
          <div className="space-y-2">
            {users.length === 0 ? (
              <p className="text-gray-500">No users found.</p>
            ) : (
              users.map((u) => (
                <div key={u.id} className="rounded-md border border-slate-200 p-3">
                  <p className="font-semibold text-navy">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email} • {u.role}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {activeTab === 'categories' && (
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-bold text-navy">Task Categories</h2>
          <div className="space-y-2">
            {categories.length === 0 ? (
              <p className="text-gray-500">No TASK_CATEGORY entries in master data.</p>
            ) : (
              categories.map((cat) => (
                <div key={cat.id} className="rounded-md border border-slate-200 p-3">
                  <p className="font-semibold text-navy">{cat.value}</p>
                  <p className="text-xs text-slate-500">{cat.key}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
