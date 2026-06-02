import { useEffect, useMemo, useRef, useState } from 'react'
import { Bot, MessageCircle, Send, Sparkles, X, Ship } from 'lucide-react'
import { backendApi } from '@/lib/api'
import { mockOfficers, mockTasks, generateAdditionalMockTasks } from '@/lib/mockData'
import { useAuthStore } from '@/lib/store'
import type { Officer, Task, UserRole } from '@/types'

type ChatRole = 'assistant' | 'user'

interface ChatMessage {
  id: string
  role: ChatRole
  text: string
  suggestions?: string[]
}

const FALLBACK_TASKS: Task[] = [...mockTasks, ...generateAdditionalMockTasks().slice(0, 6)]
const FALLBACK_OFFICERS: Officer[] = mockOfficers

const ROLE_QUICK_PROMPTS: Record<UserRole | 'default', string[]> = {
  admin: [
    'Provide system workload summary',
    'Show overdue tasks needing escalation',
    'List officers with highest pending load',
    'Suggest governance actions',
  ],
  mc: [
    'Give city-level task summary',
    'Show top risk zones by overdue tasks',
    'List high priority tasks for review',
    'Suggest strategic actions',
  ],
  amc: [
    'Show pending and in-progress summary',
    'List officers by workload',
    'Show overdue tasks by zone',
    'Suggest department actions',
  ],
  dmc: [
    'Show operational risk summary',
    'Who should receive reassignment support?',
    'List overdue tasks with owner names',
    'Suggest immediate next actions',
  ],
  officer: [
    'Show my pending tasks',
    'Show my overdue tasks',
    'What should I complete today?',
    'Give my workload summary',
  ],
  default: [
    'Show pending tasks',
    'Show overdue tasks',
    'Find officer in Pimpri',
    'Give workload summary',
  ],
}

const getRoleLabel = (role?: string | null) => {
  const normalized = String(role || '')
    .trim()
    .toLowerCase()
  const labels: Record<string, string> = {
    admin: 'System Administrator',
    mc: 'Municipal Commissioner',
    amc: 'Additional Municipal Commissioner',
    dmc: 'Deputy Municipal Commissioner',
    officer: 'Field Officer',
  }
  return labels[normalized] || 'User'
}

const getRoleActionHint = (role?: string | null) => {
  const normalized = String(role || '')
    .trim()
    .toLowerCase()

  if (normalized === 'officer') {
    return 'Prioritize overdue items first, then complete high-priority pending tasks within your assigned zone.'
  }
  if (normalized === 'dmc' || normalized === 'amc') {
    return 'Review overloaded officers and plan reassignment or escalation for overdue high-priority tasks.'
  }
  if (normalized === 'mc' || normalized === 'admin') {
    return 'Track zone-level risk trends and enforce weekly resolution targets for overdue task reduction.'
  }
  return 'Use status, zone, and ownership trends to decide task prioritization and escalation.'
}

const getQuickPromptsForRole = (role?: string | null) => {
  const normalized = String(role || '')
    .trim()
    .toLowerCase() as UserRole
  return ROLE_QUICK_PROMPTS[normalized] || ROLE_QUICK_PROMPTS.default
}

const contains = (source: string, query: string) =>
  String(source || '').toLowerCase().includes(query)

const getTaskStats = (tasks: Task[]) => {
  const stats = {
    total: tasks.length,
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
  }

  for (const task of tasks) {
    if (task.status === 'Pending') stats.pending += 1
    if (task.status === 'In Progress') stats.inProgress += 1
    if (task.status === 'Completed') stats.completed += 1
    if (task.status === 'Overdue') stats.overdue += 1
  }

  return stats
}

const getZoneSummary = (tasks: Task[]) => {
  const zoneMap = new Map<string, number>()
  for (const task of tasks) {
    const zone = task.zone || 'Unknown'
    zoneMap.set(zone, (zoneMap.get(zone) || 0) + 1)
  }

  return Array.from(zoneMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
}

const buildDummyReply = (
  query: string,
  tasks: Task[],
  officers: Officer[],
  currentUserName: string,
  currentUserRole?: string | null
) => {
  const q = query.toLowerCase().trim()
  const stats = getTaskStats(tasks)
  const roleHint = getRoleActionHint(currentUserRole)
  const taskMatches = tasks.filter((task) => {
    if (!q) return false
    return (
      contains(task.title, q) ||
      contains(task.category, q) ||
      contains(task.assigneeName, q) ||
      contains(task.status, q) ||
      contains(task.zone, q)
    )
  })

  const officerMatches = officers.filter((officer) => {
    if (!q) return false
    return (
      contains(officer.name, q) ||
      contains(officer.department, q) ||
      contains(officer.designation, q) ||
      String(officer.assignedZones || [])
        .toLowerCase()
        .includes(q)
    )
  })

  const taskLine = (task: Task) =>
    `- ${task.title} (${task.status}, ${task.priority}, ${task.zone})`
  const officerLine = (officer: Officer, assignedCount: number) =>
    `- ${officer.name} (${officer.designation}) | ${officer.department} | ${assignedCount} tasks`

  const officerTaskMap = new Map<string, number>()
  for (const task of tasks) {
    officerTaskMap.set(task.assigneeId, (officerTaskMap.get(task.assigneeId) || 0) + 1)
  }

  if (q.includes('overdue')) {
    const overdueTasks = tasks.filter((task) => task.status === 'Overdue').slice(0, 5)
    const lines =
      overdueTasks.length > 0
        ? overdueTasks.map(taskLine).join('\n')
        : '- No overdue tasks in current dummy snapshot'
    return {
      text:
        `Professional Update for ${currentUserName}\n` +
        `Summary: ${stats.overdue} overdue tasks identified in current snapshot.\n` +
        `Key Findings:\n${lines}\n` +
        `Recommended Action: ${roleHint}\n` +
        `Note: This assistant is running in frontend dummy mode.`,
      suggestions: [
        'Who owns these overdue tasks?',
        'Show high priority tasks',
        'Suggest escalation plan',
      ],
    }
  }

  if (q.includes('pending') || q.includes('in progress') || q.includes('task')) {
    const view =
      taskMatches.length > 0
        ? taskMatches.slice(0, 5)
        : tasks
            .filter((task) => task.status === 'Pending' || task.status === 'In Progress')
            .slice(0, 5)
    const lines = view.length > 0 ? view.map(taskLine).join('\n') : '- No matching tasks found'
    return {
      text:
        `Task Operations Brief\n` +
        `Summary: Total ${stats.total} | Pending ${stats.pending} | In Progress ${stats.inProgress}\n` +
        `Key Findings:\n${lines}\n` +
        `Recommended Action: ${roleHint}\n` +
        `Note: Results are generated from current frontend data snapshot.`,
      suggestions: ['Show overdue tasks', 'Find officer by zone', 'Give workload summary'],
    }
  }

  if (
    q.includes('officer') ||
    q.includes('inspector') ||
    q.includes('department') ||
    officerMatches.length > 0
  ) {
    const shortlist = (officerMatches.length > 0 ? officerMatches : officers).slice(0, 5)
    const lines =
      shortlist.length > 0
        ? shortlist.map((officer) => officerLine(officer, officerTaskMap.get(officer.id) || 0)).join('\n')
        : '- No officer match found'
    return {
      text:
        `Officer Capacity Brief\n` +
        `Summary: Officer search completed against available records.\n` +
        `Key Findings:\n${lines}\n` +
        `Recommended Action: Validate officer workload before assigning new high-priority tasks.\n` +
        `Note: This is a simulated recommendation flow.`,
      suggestions: ['Find officer in Pimpri', 'Who has highest workload?', 'Show pending tasks'],
    }
  }

  if (q.includes('zone') || q.includes('ward') || q.includes('area')) {
    const topZones = getZoneSummary(tasks)
    const lines =
      topZones.length > 0
        ? topZones.map(([zone, count]) => `- ${zone}: ${count} tasks`).join('\n')
        : '- No zone data available'
    return {
      text:
        `Zone Risk Snapshot\n` +
        `Summary: Top zones by task volume identified.\n` +
        `Key Findings:\n${lines}\n` +
        `Recommended Action: Monitor the highest-load zone for potential delays and escalation.\n` +
        `Note: Frontend dummy analysis only.`,
      suggestions: ['Find officer in Pimpri', 'Show overdue tasks', 'Suggest next actions'],
    }
  }

  if (q.includes('summary') || q.includes('analysis') || q.includes('dashboard')) {
    const topZones = getZoneSummary(tasks)
      .map(([zone, count]) => `${zone} (${count})`)
      .join(', ')
    return {
      text:
        `Dashboard Summary\n` +
        `Summary: Tasks ${stats.total} | Pending ${stats.pending} | In Progress ${stats.inProgress} | Completed ${stats.completed} | Overdue ${stats.overdue}\n` +
        `Key Findings: Top zones ${topZones || 'N/A'}\n` +
        `Recommended Action: ${roleHint}\n` +
        `Note: Snapshot is based on frontend dummy data context.`,
      suggestions: ['Show pending tasks', 'Show overdue tasks', 'Suggest next actions'],
    }
  }

  if (q.includes('escalation') || q.includes('risk') || q.includes('priority')) {
    const highRisk = tasks
      .filter((task) => task.status === 'Overdue' || task.priority === 'Critical')
      .slice(0, 5)
    const lines =
      highRisk.length > 0 ? highRisk.map(taskLine).join('\n') : '- No high-risk tasks in current snapshot'
    return {
      text:
        `Escalation Readiness Brief\n` +
        `Summary: ${highRisk.length} high-risk items detected.\n` +
        `Key Findings:\n${lines}\n` +
        `Recommended Action: Review owner accountability and define closure timelines for each high-risk task.\n` +
        `Note: This is advisory output from dummy assistant mode.`,
      suggestions: ['Show overdue tasks needing escalation', 'List officers with highest pending load', 'Suggest next actions'],
    }
  }

  return {
    text:
      `PCMC Operations Assistant can currently support:\n` +
      `- task status summaries\n` +
      `- officer and zone lookup\n` +
      `- workload and escalation suggestions\n` +
      `Please ask using operational terms such as "pending", "overdue", "officer", "zone", or "summary".\n` +
      `Note: Responses are simulated from frontend snapshot data.`,
    suggestions: getQuickPromptsForRole(currentUserRole).slice(0, 4),
  }
}

export function AppAssistant() {
  const { user } = useAuthStore()
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [tasks, setTasks] = useState<Task[]>(FALLBACK_TASKS)
  const [officers, setOfficers] = useState<Officer[]>(FALLBACK_OFFICERS)
  const [hasLoadedContext, setHasLoadedContext] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])

  const scrollRef = useRef<HTMLDivElement | null>(null)
  const currentUserName = user?.name || 'team'
  const currentRoleLabel = getRoleLabel(user?.role)
  const roleQuickPrompts = useMemo(() => getQuickPromptsForRole(user?.role), [user?.role])

  const taskStats = useMemo(() => getTaskStats(tasks), [tasks])

  useEffect(() => {
    if (!user) return
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text:
          `Welcome ${currentUserName}. I am PCMC Operations Assistant.\n` +
          `Profile: ${currentRoleLabel}\n` +
          `Scope: task monitoring, officer lookup, workload analysis, and escalation suggestions.\n` +
          `Mode: Professional dummy advisor using frontend snapshot data.`,
        suggestions: roleQuickPrompts.slice(0, 4),
      },
    ])
  }, [user, currentRoleLabel, currentUserName, roleQuickPrompts])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isTyping, isOpen])

  useEffect(() => {
    if (!isOpen || hasLoadedContext) return

    const loadContext = async () => {
      const [taskResponse, officerResponse] = await Promise.all([
        backendApi.getTasks(),
        backendApi.getUsersByRole('officer'),
      ])

      if (taskResponse.success && Array.isArray(taskResponse.data) && taskResponse.data.length > 0) {
        setTasks(taskResponse.data as Task[])
      }

      if (officerResponse.success && Array.isArray(officerResponse.data) && officerResponse.data.length > 0) {
        const normalizedOfficers: Officer[] = officerResponse.data.map((entry: any) => ({
          id: String(entry.id || ''),
          name: String(entry.name || ''),
          designation: String(entry.designation || 'Officer'),
          department: String(entry.department || 'General'),
          email: String(entry.email || ''),
          phone: entry.phone ? String(entry.phone) : undefined,
          assignedZones: Array.isArray(entry.assignedZones) ? entry.assignedZones : [],
          isActive: entry.isActive !== false,
          createdAt: String(entry.createdAt || new Date().toISOString()),
        }))
        setOfficers(normalizedOfficers)
      }

      setHasLoadedContext(true)
    }

    loadContext()
  }, [isOpen, hasLoadedContext])

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim()
    if (!text || isTyping) return

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    const reply = buildDummyReply(text, tasks, officers, currentUserName, user?.role)

    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: reply.text,
          suggestions: reply.suggestions,
        },
      ])
      setIsTyping(false)
    }, 450)
  }

  if (!user) return null

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen ? (
        <div className="flex h-[560px] w-[360px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#0C66E4] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <div className="rounded-full bg-white/20 p-2">
                <Ship size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold">PCMC Operations Assistant</p>
                <p className="text-xs text-blue-100">Professional Advisory | Dummy Mode</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-md p-1 text-white/90 transition hover:bg-white/20 hover:text-white"
              aria-label="Close assistant"
            >
              <X size={18} />
            </button>
          </div>

          <div className="border-b border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-600">
            Access Scope: {currentRoleLabel} | Snapshot: {taskStats.total} tasks | {officers.length} officers
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3 py-2 text-sm shadow-sm ${
                    message.role === 'user'
                      ? 'bg-[#0C66E4] text-white'
                      : 'border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <p className="whitespace-pre-line">{message.text}</p>
                  {message.role === 'assistant' && message.suggestions && message.suggestions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {message.suggestions.slice(0, 3).map((suggestion) => (
                        <button
                          key={`${message.id}-${suggestion}`}
                          type="button"
                          onClick={() => sendMessage(suggestion)}
                          className="rounded-full border border-slate-200 bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
                  <Sparkles size={14} className="text-[#0C66E4]" />
                  Analyzing current operational snapshot...
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 bg-white p-3">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {roleQuickPrompts.slice(0, 3).map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    sendMessage(input)
                  }
                }}
                type="text"
                placeholder="Ask for task, officer, zone, or escalation insight..."
                className="h-10 flex-1 rounded-lg border border-slate-300 px-3 text-sm outline-none transition focus:border-[#0C66E4]"
              />
              <button
                type="button"
                onClick={() => sendMessage(input)}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0C66E4] text-white transition hover:bg-[#0B5BD3]"
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 rounded-full bg-[#0C66E4] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#0B5BD3]"
          aria-label="Open assistant chat"
        >
          <MessageCircle size={18} />
          Ops Assistant
        </button>
      )}
    </div>
  )
}
