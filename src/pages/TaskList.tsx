import { useEffect, useMemo, useState } from 'react'
import {
  BarChart3,
  Bookmark,
  ChevronDown,
  MoreHorizontal,
  Plus,
  Search,
  Star,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { backendApi } from '@/lib/api'
import { labelFor, useI18n } from '@/lib/i18n'
import type { Task } from '@/types'

type BoardColumnId = 'TO_DO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE'

const BOARD_COLUMNS: { id: BoardColumnId; title: string }[] = [
  { id: 'TO_DO', title: 'TO DO' },
  { id: 'IN_PROGRESS', title: 'IN PROGRESS' },
  { id: 'IN_REVIEW', title: 'IN REVIEW' },
  { id: 'DONE', title: 'DONE' },
]

const columnForTask = (task: Task): BoardColumnId => {
  if (task.status === 'Completed') return 'DONE'
  if (task.status === 'Rework Required' || task.status === 'On Hold' || task.status === 'Overdue') {
    return 'IN_REVIEW'
  }
  if (task.status === 'In Progress') return 'IN_PROGRESS'
  return 'TO_DO'
}

const issueKeyFor = (id: string) => {
  const num = Number(String(id).replace(/[^\d]/g, '')) || 0
  return `TV-${320 + num}`
}

const avatarTone = (text: string) => {
  const tones = [
    'bg-[#DEEBFF] text-[#0C66E4]',
    'bg-[#FCE4EC] text-[#AD1457]',
    'bg-[#E8F5E9] text-[#2E7D32]',
    'bg-[#F3E5F5] text-[#6A1B9A]',
  ]
  const seed = String(text || '')
    .split('')
    .reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  return tones[seed % tones.length]
}

const categoryTone = (value: string) => {
  const tones = [
    'bg-[#1D7AFC] text-white',
    'bg-[#1F845A] text-white',
    'bg-[#6554C0] text-white',
    'bg-[#F5CD47] text-[#172B4D]',
  ]
  const seed = String(value || '')
    .split('')
    .reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  return tones[seed % tones.length]
}

export function TaskList() {
  const navigate = useNavigate()
  const { language } = useI18n()
  const [allTasks, setAllTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const fetchTasks = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const response = await backendApi.getTasks()
        if (response.success && Array.isArray(response.data)) {
          setAllTasks(response.data as Task[])
        } else {
          setError(response.error || 'Failed to fetch tasks')
          setAllTasks([])
        }
      } catch (err: any) {
        setError(err.message || 'Failed to fetch tasks')
        setAllTasks([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchTasks()
  }, [])

  const filteredTasks = useMemo(() => {
    const term = searchTerm.toLowerCase().trim()
    return allTasks.filter((task) => {
      if (!term) return true
      return (
        String(task.title || '').toLowerCase().includes(term) ||
        String(task.description || '').toLowerCase().includes(term) ||
        String(task.assigneeName || '').toLowerCase().includes(term) ||
        issueKeyFor(String(task.id)).toLowerCase().includes(term)
      )
    })
  }, [allTasks, searchTerm])

  const assigneePool = useMemo(() => {
    const seen = new Map<string, string>()
    for (const task of filteredTasks) {
      if (!seen.has(task.assigneeName)) {
        seen.set(task.assigneeName, task.assigneeName)
      }
    }
    return Array.from(seen.values())
  }, [filteredTasks])

  const visibleAssignees = assigneePool.slice(0, 4)
  const hiddenAssignees = Math.max(assigneePool.length - visibleAssignees.length, 0)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">Projects / Task Management</p>
          <h1 className="mt-1 text-4xl font-semibold text-[#172B4D]">Board</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-md border border-slate-300 bg-white p-2 text-slate-600 hover:bg-slate-100"
          >
            <Star size={18} />
          </button>
          <button
            type="button"
            className="rounded-md border border-slate-300 bg-white p-2 text-slate-600 hover:bg-slate-100"
          >
            <MoreHorizontal size={18} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search board"
              className="h-10 w-44 rounded-md border border-slate-300 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-[#0C66E4]"
            />
          </label>

          <div className="flex items-center">
            {visibleAssignees.map((assignee, index) => (
              <button
                key={assignee}
                type="button"
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-xs font-semibold ${avatarTone(
                  assignee
                )}`}
                style={{ marginLeft: index === 0 ? 0 : -8 }}
                title={assignee}
              >
                {assignee
                  .split(' ')
                  .map((part) => part[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </button>
            ))}
            {hiddenAssignees > 0 && (
              <span className="ml-2 text-sm font-medium text-slate-500">+{hiddenAssignees}</span>
            )}
          </div>

          <button
            type="button"
            className="flex h-10 items-center gap-1 rounded-md border border-transparent bg-transparent px-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            Epic <ChevronDown size={16} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Group by
          </span>
          <button
            type="button"
            className="flex h-10 items-center gap-1 rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            None <ChevronDown size={16} />
          </button>
          <button
            type="button"
            className="flex h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <BarChart3 size={16} />
            Insights
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
          Loading tasks...
        </div>
      )}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto pb-3">
        <div className="flex min-w-max items-start gap-3">
          {BOARD_COLUMNS.map((column) => {
            const tasks = filteredTasks.filter((task) => columnForTask(task) === column.id)
            return (
              <section
                key={column.id}
                className="flex h-[calc(100vh-230px)] min-h-[560px] w-[300px] shrink-0 flex-col rounded-lg bg-[#EBECF0] p-2"
              >
                <div className="mb-2 flex items-center gap-2 px-1 py-1 text-sm font-bold uppercase tracking-wide text-slate-700">
                  <span>{column.title}</span>
                  <span className="text-slate-500">{tasks.length}</span>
                </div>

                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">
                  {tasks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => navigate(`/tasks/${task.id}`)}
                      className="w-full rounded-md border border-slate-300 bg-white p-3 text-left shadow-[0_1px_2px_rgba(9,30,66,0.25)] transition hover:border-slate-400 hover:shadow-[0_4px_8px_rgba(9,30,66,0.2)]"
                    >
                      <h3 className="text-sm font-semibold leading-6 text-[#172B4D]">
                        {task.title}
                      </h3>

                      <div className="mt-2">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 text-xs font-bold uppercase ${categoryTone(
                            task.category
                          )}`}
                        >
                          {labelFor(language, task.category)}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Bookmark size={14} className="text-[#58A55C]" />
                          {issueKeyFor(String(task.id))}
                        </span>

                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${avatarTone(
                            task.assigneeName
                          )}`}
                          title={task.assigneeName}
                        >
                          {task.assigneeName
                            .split(' ')
                            .map((part) => part[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>
                      </div>
                    </button>
                  ))}

                  {tasks.length === 0 && (
                    <div className="rounded-md border border-dashed border-slate-300 bg-white/70 p-4 text-sm text-slate-500">
                      No issues
                    </div>
                  )}
                </div>
              </section>
            )
          })}

          <button
            type="button"
            className="mt-7 flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-[#EBECF0] text-slate-600 hover:bg-slate-300"
            onClick={() => navigate('/tasks/create')}
            title="Create issue"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
