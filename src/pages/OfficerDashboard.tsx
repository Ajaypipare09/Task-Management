import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Bookmark,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ListChecks,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/lib/store'
import { backendApi } from '@/lib/api'
import type { Task } from '@/types'

type BoardColumnId = 'TO_DO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE'
type CalendarCell = {
  date: Date
  key: string
  isCurrentMonth: boolean
}
type TaskDeadlineMeta = {
  task: Task
  dueDate: Date
  dueDateKey: string
  diffDays: number
  isCompleted: boolean
}

const BOARD_COLUMNS: { id: BoardColumnId; title: string }[] = [
  { id: 'TO_DO', title: 'TO DO' },
  { id: 'IN_PROGRESS', title: 'IN PROGRESS' },
  { id: 'IN_REVIEW', title: 'IN REVIEW' },
  { id: 'DONE', title: 'DONE' },
]
const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const DAY_IN_MS = 24 * 60 * 60 * 1000
const IN_PROGRESS_WIP_LIMIT = 5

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

const priorityTone: Record<Task['priority'], string> = {
  Critical: 'bg-red-100 text-red-700',
  High: 'bg-orange-100 text-orange-700',
  Medium: 'bg-blue-100 text-blue-700',
  Low: 'bg-green-100 text-green-700',
}

const formatDueDate = (deadline: string) => {
  const date = new Date(deadline)
  if (Number.isNaN(date.getTime())) return 'No date'
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

const dateKeyFor = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate())

const parseTaskDate = (value: string) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

const parseDateKey = (key: string) => {
  const [yearRaw, monthRaw, dayRaw] = key.split('-')
  const year = Number(yearRaw)
  const month = Number(monthRaw)
  const day = Number(dayRaw)
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return null
  }

  const date = new Date(year, month - 1, day)
  return Number.isNaN(date.getTime()) ? null : date
}

const formatDateKey = (key: string) => {
  const date = parseDateKey(key)
  if (!date) return 'Selected date'
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const buildCalendarCells = (month: Date): CalendarCell[] => {
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const firstDay = new Date(year, monthIndex, 1)
  const mondayOffset = (firstDay.getDay() + 6) % 7
  const gridStart = new Date(year, monthIndex, 1 - mondayOffset)

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index
    )
    return {
      date,
      key: dateKeyFor(date),
      isCurrentMonth: date.getMonth() === monthIndex,
    }
  })
}

const priorityRank: Record<Task['priority'], number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
}

export function OfficerDashboard() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selectedDateKey, setSelectedDateKey] = useState(() =>
    dateKeyFor(new Date())
  )

  useEffect(() => {
    const load = async () => {
      setIsLoading(true)
      const response = user?.id
        ? await backendApi.getTasksByUser(user.id)
        : await backendApi.getTasks()
      if (response.success && Array.isArray(response.data)) {
        setTasks(response.data as Task[])
      } else {
        setTasks([])
      }
      setIsLoading(false)
    }
    load()
  }, [user?.id])

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((t) => t.status === 'Completed').length
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length
    const pending = tasks.filter((t) => t.status === 'Pending').length
    const overdue = tasks.filter((t) => t.status === 'Overdue').length
    return { total, completed, inProgress, pending, overdue }
  }, [tasks])

  const boardColumns = useMemo(
    () =>
      BOARD_COLUMNS.map((column) => ({
        ...column,
        tasks: tasks.filter((task) => columnForTask(task) === column.id),
      })),
    [tasks]
  )

  const deadlineMeta = useMemo<TaskDeadlineMeta[]>(
    () =>
      tasks
        .map((task) => {
          const parsed = parseTaskDate(task.deadline)
          if (!parsed) return null

          const dueDate = startOfDay(parsed)
          const today = startOfDay(new Date())
          const diffDays = Math.round(
            (dueDate.getTime() - today.getTime()) / DAY_IN_MS
          )

          return {
            task,
            dueDate,
            dueDateKey: dateKeyFor(dueDate),
            diffDays,
            isCompleted: task.status === 'Completed',
          }
        })
        .filter((entry): entry is TaskDeadlineMeta => entry !== null),
    [tasks]
  )

  const tasksByDate = useMemo(() => {
    const map = new Map<string, TaskDeadlineMeta[]>()
    deadlineMeta.forEach((entry) => {
      const current = map.get(entry.dueDateKey) ?? []
      current.push(entry)
      map.set(entry.dueDateKey, current)
    })
    return map
  }, [deadlineMeta])

  const calendarCells = useMemo(
    () => buildCalendarCells(calendarMonth),
    [calendarMonth]
  )

  const calendarMonthLabel = useMemo(
    () =>
      calendarMonth.toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
      }),
    [calendarMonth]
  )

  const selectedDayTasks = useMemo(() => {
    const entries = tasksByDate.get(selectedDateKey) ?? []
    return [...entries].sort((a, b) => {
      const priorityDelta = priorityRank[a.task.priority] - priorityRank[b.task.priority]
      if (priorityDelta !== 0) return priorityDelta
      return a.task.title.localeCompare(b.task.title)
    })
  }, [selectedDateKey, tasksByDate])

  const operationalInsights = useMemo(() => {
    const dueToday = deadlineMeta.filter(
      (entry) => !entry.isCompleted && entry.diffDays === 0
    )
    const upcomingWeek = deadlineMeta
      .filter((entry) => !entry.isCompleted && entry.diffDays > 0 && entry.diffDays <= 7)
      .sort((a, b) => a.diffDays - b.diffDays)
    const overdueOpen = deadlineMeta
      .filter((entry) => !entry.isCompleted && entry.diffDays < 0)
      .sort((a, b) => a.diffDays - b.diffDays)
    const inProgress = tasks.filter((task) => task.status === 'In Progress')

    return {
      dueToday,
      upcomingWeek,
      overdueOpen,
      inProgressCount: inProgress.length,
      isWipHealthy: inProgress.length <= IN_PROGRESS_WIP_LIMIT,
    }
  }, [deadlineMeta, tasks])

  const todayKey = dateKeyFor(new Date())

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy">Officer Dashboard</h1>
          <p className="mt-1 text-gray-600">Live workload and status overview</p>
        </div>
        <Button onClick={() => navigate('/tasks')}>Open Task List</Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        <Card className="p-4"><p>Total</p><p className="text-2xl font-bold">{stats.total}</p></Card>
        <Card className="p-4"><p>Pending</p><p className="text-2xl font-bold text-amber-600">{stats.pending}</p></Card>
        <Card className="p-4"><p>In Progress</p><p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p></Card>
        <Card className="p-4"><p>Completed</p><p className="text-2xl font-bold text-green-600">{stats.completed}</p></Card>
        <Card className="p-4"><p>Overdue</p><p className="text-2xl font-bold text-red-600">{stats.overdue}</p></Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="p-5">
          <div className="mb-2 flex items-center gap-2">
            <Clock3 size={16} className="text-jira-blue" />
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">Today Focus</h2>
          </div>
          <p className="text-3xl font-bold text-navy">{operationalInsights.dueToday.length}</p>
          <p className="mt-1 text-sm text-slate-600">Tasks due today</p>
          {operationalInsights.dueToday.length > 0 && (
            <p className="mt-3 text-xs text-slate-500">
              Start with highest priority items first to reduce end-of-day spillover.
            </p>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-2 flex items-center gap-2">
            <CalendarDays size={16} className="text-jira-blue" />
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">Next 7 Days</h2>
          </div>
          <p className="text-3xl font-bold text-navy">{operationalInsights.upcomingWeek.length}</p>
          <p className="mt-1 text-sm text-slate-600">Upcoming deadlines</p>
          {operationalInsights.upcomingWeek.length > 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              Nearest: {operationalInsights.upcomingWeek[0].task.title}
            </p>
          ) : (
            <p className="mt-3 text-xs text-slate-500">No upcoming deadlines in next week.</p>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-2 flex items-center gap-2">
            <ListChecks size={16} className="text-jira-blue" />
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">Flow Health</h2>
          </div>
          <p
            className={`text-3xl font-bold ${
              operationalInsights.isWipHealthy ? 'text-green-600' : 'text-amber-600'
            }`}
          >
            {operationalInsights.inProgressCount}/{IN_PROGRESS_WIP_LIMIT}
          </p>
          <p className="mt-1 text-sm text-slate-600">In Progress vs WIP limit</p>
          {!operationalInsights.isWipHealthy && (
            <p className="mt-3 text-xs text-amber-700">
              New work hold karo, pehle active tasks complete karo.
            </p>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy">Task Calendar</h2>
            <p className="text-sm text-slate-500">Due date visibility for daily planning and review</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() =>
                setCalendarMonth(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                )
              }
            >
              <ChevronLeft size={14} />
            </Button>
            <p className="min-w-[150px] text-center text-sm font-semibold text-slate-700">
              {calendarMonthLabel}
            </p>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() =>
                setCalendarMonth(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                )
              }
            >
              <ChevronRight size={14} />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <div className="mb-2 grid grid-cols-7 gap-1">
              {WEEKDAY_LABELS.map((day) => (
                <p
                  key={day}
                  className="rounded-md bg-slate-100 py-2 text-center text-xs font-bold uppercase tracking-wide text-slate-600"
                >
                  {day}
                </p>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((cell) => {
                const cellEntries = tasksByDate.get(cell.key) ?? []
                const openTaskCount = cellEntries.filter((entry) => !entry.isCompleted).length
                const overdueCount = cellEntries.filter(
                  (entry) => !entry.isCompleted && entry.diffDays < 0
                ).length
                const isSelected = selectedDateKey === cell.key
                const isToday = todayKey === cell.key

                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => {
                      setSelectedDateKey(cell.key)
                      if (!cell.isCurrentMonth) {
                        setCalendarMonth(
                          new Date(cell.date.getFullYear(), cell.date.getMonth(), 1)
                        )
                      }
                    }}
                    className={`min-h-[84px] rounded-md border p-2 text-left transition ${
                      isSelected
                        ? 'border-jira-blue bg-jira-blue-light'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span
                        className={`text-sm font-semibold ${
                          cell.isCurrentMonth ? 'text-slate-700' : 'text-slate-400'
                        } ${isToday ? 'underline underline-offset-4' : ''}`}
                      >
                        {cell.date.getDate()}
                      </span>
                      {openTaskCount > 0 && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                          {openTaskCount}
                        </span>
                      )}
                    </div>

                    {overdueCount > 0 && (
                      <span className="mt-2 inline-flex rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold text-red-700">
                        Overdue {overdueCount}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <div className="mb-3 flex items-center gap-2">
              <CalendarDays size={15} className="text-jira-blue" />
              <p className="text-sm font-bold text-slate-700">
                Agenda | {formatDateKey(selectedDateKey)}
              </p>
            </div>

            {selectedDayTasks.length === 0 ? (
              <p className="rounded-md border border-dashed border-slate-300 bg-white p-3 text-sm text-slate-500">
                No tasks due on this date.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedDayTasks.map((entry) => (
                  <button
                    key={entry.task.id}
                    type="button"
                    onClick={() => navigate(`/tasks/${entry.task.id}`)}
                    className="w-full rounded-md border border-slate-200 bg-white p-3 text-left transition hover:border-slate-300"
                  >
                    <p className="text-sm font-semibold text-navy">{entry.task.title}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 font-bold uppercase ${priorityTone[entry.task.priority]}`}
                      >
                        {entry.task.priority}
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                        {entry.task.status}
                      </span>
                      <span className="text-slate-500">
                        {entry.task.zone || 'Zone N/A'} / {entry.task.ward || 'Ward N/A'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>

      {operationalInsights.overdueOpen.length > 0 && (
        <Card className="border-red-200 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 text-red-600" size={18} />
            <div>
              <p className="font-semibold text-red-800">
                {operationalInsights.overdueOpen.length} open overdue task(s) need attention
              </p>
              <p className="mt-1 text-sm text-red-700">
                Oldest pending: {operationalInsights.overdueOpen[0]?.task.title}
              </p>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy">My Tasks Board</h2>
            <p className="text-sm text-slate-500">Jira-style column layout for quick tracking</p>
          </div>
          <Button variant="outline" onClick={() => navigate('/tasks')}>
            Full Board
          </Button>
        </div>

        {isLoading ? (
          <p className="text-gray-500">Loading...</p>
        ) : tasks.length === 0 ? (
          <p className="text-gray-500">No tasks available.</p>
        ) : (
          <div className="overflow-x-auto pb-2">
            <div className="flex min-w-max items-start gap-3">
              {boardColumns.map((column) => (
                <section
                  key={column.id}
                  className="flex h-[calc(100vh-320px)] min-h-[460px] w-[290px] shrink-0 flex-col rounded-lg bg-[#EBECF0] p-2"
                >
                  <div className="mb-2 flex items-center gap-2 px-1 py-1 text-xs font-bold uppercase tracking-wide text-slate-700">
                    <span>{column.title}</span>
                    <span className="text-slate-500">{column.tasks.length}</span>
                  </div>

                  <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">
                    {column.tasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => navigate(`/tasks/${task.id}`)}
                        className="w-full rounded-md border border-slate-300 bg-white p-3 text-left shadow-[0_1px_2px_rgba(9,30,66,0.25)] transition hover:border-slate-400 hover:shadow-[0_4px_8px_rgba(9,30,66,0.2)]"
                      >
                        <h3 className="text-sm font-semibold leading-6 text-[#172B4D]">{task.title}</h3>

                        <div className="mt-2 flex items-center gap-2">
                          <span
                            className={`inline-flex rounded px-2 py-0.5 text-[11px] font-bold uppercase ${priorityTone[task.priority]}`}
                          >
                            {task.priority}
                          </span>
                          <span className="text-[11px] font-semibold uppercase text-slate-500">
                            {task.status}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
                            <Bookmark size={13} className="text-[#58A55C]" />
                            {issueKeyFor(String(task.id))}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays size={12} />
                            {formatDueDate(task.deadline)}
                          </span>
                        </div>
                      </button>
                    ))}

                    {column.tasks.length === 0 && (
                      <div className="rounded-md border border-dashed border-slate-300 bg-white/70 p-4 text-sm text-slate-500">
                        No issues
                      </div>
                    )}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
