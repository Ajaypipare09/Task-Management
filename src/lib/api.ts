import { mockMasterData } from '@/lib/mockData'

const API_BASE_CANDIDATES = [
  '/api',
  '/api/api',
]
let resolvedApiBaseUrl: string | null = null

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

const toTitleCase = (value: string) =>
  value
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(' ')

const normalizeStatus = (status: string) => {
  const normalized = String(status || '')
    .trim()
    .toUpperCase()
    .replace(/-/g, '_')
    .replace(/\s+/g, '_')
  const map: Record<string, string> = {
    PENDING: 'Pending',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
    OVERDUE: 'Overdue',
    ON_HOLD: 'On Hold',
    REWORK_REQUIRED: 'Rework Required',
  }
  return map[normalized] || toTitleCase(normalized.replace(/_/g, ' '))
}

const normalizePriority = (priority: string) => {
  const normalized = String(priority || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '_')
  const map: Record<string, string> = {
    URGENT: 'Critical',
    HIGH: 'High',
    MEDIUM: 'Medium',
    LOW: 'Low',
    CRITICAL: 'Critical',
  }
  return map[normalized] || toTitleCase(normalized.replace(/_/g, ' '))
}

const toBackendPriority = (priority: string) => {
  const normalized = String(priority || '').trim().toUpperCase()
  if (normalized === 'CRITICAL') return 'URGENT'
  return normalized
}

const toBackendStatus = (status: string) =>
  String(status || '')
    .trim()
    .toUpperCase()
    .replace(/-/g, '_')
    .replace(/\s+/g, '_')

const resolveAssignedToId = (task: any) =>
  task?.assignedTo?.id ?? task?.assignedToId ?? task?.assigneeId ?? task?.assignee

const normalizeTask = (task: any) => {
  const assigneeName =
    task.assigneeName ||
    task.assignedToName ||
    task.assignee?.name ||
    [task.assignedTo?.firstName, task.assignedTo?.lastName].filter(Boolean).join(' ') ||
    [task.assignedTo?.first_name, task.assignedTo?.last_name].filter(Boolean).join(' ') ||
    [task.firstName, task.lastName].filter(Boolean).join(' ') ||
    ''

  return {
    ...task,
    id: String(task.id ?? ''),
    assigneeId: String(task.assigneeId ?? task.assignedTo?.id ?? ''),
    assigneeName,
    assigneeDesignation:
      task.assigneeDesignation || task.assignedTo?.designation || '',
    priority: normalizePriority(task.priority),
    status: normalizeStatus(task.status),
    deadline: task.deadline || task.dueDate || task.due_date || '',
    createdAt: task.createdAt || task.created_at || '',
    updatedAt: task.updatedAt || task.updated_at || '',
  }
}

const normalizeTaskProgress = (entry: any) => ({
  ...entry,
  id: String(entry?.id ?? ''),
  taskId: String(entry?.taskId ?? ''),
  remarks: String(entry?.remarks || entry?.comment || ''),
  status: normalizeStatus(entry?.status || ''),
  createdBy: String(entry?.createdBy || entry?.userId || ''),
  createdAt: entry?.createdAt || entry?.created_at || '',
})

const normalizeUser = (user: any) => {
  const name =
    user.name ||
    [user.firstName, user.lastName].filter(Boolean).join(' ') ||
    [user.first_name, user.last_name].filter(Boolean).join(' ') ||
    user.email ||
    ''

  const roleRaw = String(user.role || '').toLowerCase()
  const roleMap: Record<string, string> = {
    municipal_commissioner: 'mc',
    additional_municipal_commissioner: 'amc',
    deputy_municipal_commissioner: 'dmc',
    officer_staff: 'officer',
  }

  return {
    ...user,
    id: String(user.id ?? ''),
    name,
    role: (roleMap[roleRaw] || roleRaw || 'officer'),
    department:
      user.department?.name || user.departmentName || user.department || '',
    createdAt: user.createdAt || user.created_at || '',
  }
}

const mapCreateTaskPayload = (task: any) => {
  const assignedToId = resolveAssignedToId(task)
  const normalizedAssignedToId = assignedToId
    ? Number(assignedToId) || assignedToId
    : undefined

  return {
    title: task.title,
    description: task.description || '',
    assignedTo: normalizedAssignedToId ? { id: normalizedAssignedToId } : undefined,
    assignedToId: normalizedAssignedToId,
    assigned_to_id: normalizedAssignedToId,
    assigneeId: normalizedAssignedToId,
    category: task.category || '',
    zone: task.zone || '',
    ward: task.ward || '',
    priority: toBackendPriority(task.priority || 'MEDIUM'),
    status: toBackendStatus(task.status || 'PENDING'),
    dueDate: task.dueDate || task.deadline || null,
  }
}

const mapUpdateTaskPayload = (task: any) => {
  const assignedToId = resolveAssignedToId(task)
  const normalizedAssignedToId = assignedToId
    ? Number(assignedToId) || assignedToId
    : undefined

  return {
    assigneeId: normalizedAssignedToId,
    assigneeName: task.assigneeName || undefined,
    assigneeDesignation: task.assigneeDesignation || undefined,
    assignedTo: normalizedAssignedToId ? { id: normalizedAssignedToId } : undefined,
    assignedToId: normalizedAssignedToId,
    assigned_to_id: normalizedAssignedToId,
    title: task.title,
    description: task.description || '',
    category: task.category || '',
    zone: task.zone || '',
    ward: task.ward || '',
    priority: toBackendPriority(task.priority || 'MEDIUM'),
    status: toBackendStatus(task.status || 'PENDING'),
    dueDate: task.dueDate || task.deadline || null,
  }
}

const toBackendRole = (role: string) => {
  const normalized = String(role || '').trim().toLowerCase()
  const map: Record<string, string> = {
    admin: 'ADMIN',
    mc: 'MUNICIPAL_COMMISSIONER',
    amc: 'ADDITIONAL_MUNICIPAL_COMMISSIONER',
    dmc: 'DEPUTY_MUNICIPAL_COMMISSIONER',
    officer: 'OFFICER',
  }
  return map[normalized] || role
}

// Helper function for API calls
const apiCall = async (
  endpoint: string,
  method: string = 'GET',
  data?: any
) => {
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  }

  if (data && (method === 'POST' || method === 'PUT')) {
    options.body = JSON.stringify(data)
  }

  const baseUrls = resolvedApiBaseUrl
    ? [resolvedApiBaseUrl, ...API_BASE_CANDIDATES.filter((b) => b !== resolvedApiBaseUrl)]
    : API_BASE_CANDIDATES

  let lastError = 'Failed to fetch'

  for (const baseUrl of baseUrls) {
    const url = `${baseUrl}${endpoint}`
    try {
      const response = await fetch(url, options)

      if (!response.ok) {
        const errorText = await response.text()
        let parsedError = ''
        if (errorText) {
          try {
            const errorJson = JSON.parse(errorText)
            parsedError =
              errorJson?.message ||
              errorJson?.error ||
              errorJson?.errors?.[0]?.defaultMessage ||
              ''
          } catch {
            parsedError = errorText
          }
        }
        lastError = parsedError || `HTTP error! status: ${response.status}`
        continue
      }

      resolvedApiBaseUrl = baseUrl
      const responseText = await response.text()
      const responseData = responseText ? JSON.parse(responseText) : null
      return {
        success: true,
        data: responseData,
      }
    } catch (error: any) {
      lastError = error?.message || 'Failed to fetch'
    }
  }

  return {
    success: false,
    error: lastError,
  }
}

const rootCall = async (
  endpoint: string,
  method: string = 'GET',
  data?: any
) => {
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  }

  if (data && (method === 'POST' || method === 'PUT')) {
    options.body = JSON.stringify(data)
  }

  const rootBaseCandidates = ['', '/api', '/api/api']
  let lastError = 'Failed to fetch'

  for (const baseUrl of rootBaseCandidates) {
    const url = `${baseUrl}${endpoint}`
    try {
      const response = await fetch(url, options)
      if (!response.ok) {
        lastError = `HTTP error! status: ${response.status}`
        continue
      }

      const responseText = await response.text()
      const responseData = responseText ? JSON.parse(responseText) : null
      return {
        success: true,
        data: responseData,
      }
    } catch (error: any) {
      lastError = error?.message || 'Failed to fetch'
    }
  }

  return {
    success: false,
    error: lastError,
  }
}

const masterDataCall = async (
  path: string,
  method: string = 'GET',
  data?: any
) => {
  // Prefer standard API base handling first, then fallback to root route.
  const primary = await apiCall(path, method, data)
  if (primary.success) return primary
  return rootCall(path, method, data)
}

const getMockMasterData = (category?: string) => {
  const activeData = mockMasterData.filter((item) => item.isActive)
  if (!category) return activeData
  return activeData.filter((item) => item.category === category)
}

export const backendApi = {
  // ====== TASKS ======
  getTasks: async () => {
    const response = await apiCall('/tasks')
    if (response.success && Array.isArray(response.data)) {
      return {
        ...response,
        data: response.data.map(normalizeTask),
      }
    }
    return response
  },

  getTaskById: async (id: number | string) => {
    const response = await apiCall(`/tasks/${id}`)
    if (response.success && response.data) {
      return {
        ...response,
        data: normalizeTask(response.data),
      }
    }
    return response
  },

  getTasksByUser: async (userId: number | string) => {
    const response = await apiCall(`/tasks/user/${userId}`)
    if (response.success && Array.isArray(response.data)) {
      return {
        ...response,
        data: response.data.map(normalizeTask),
      }
    }
    return response
  },

  getTasksByStatus: async (status: string) => {
    const response = await apiCall(`/tasks/status/${toBackendStatus(status)}`)
    if (response.success && Array.isArray(response.data)) {
      return {
        ...response,
        data: response.data.map(normalizeTask),
      }
    }
    return response
  },

  createTask: async (task: any) => {
    const response = await apiCall('/tasks', 'POST', mapCreateTaskPayload(task))
    if (response.success && response.data) {
      return {
        ...response,
        data: normalizeTask(response.data),
      }
    }
    return response
  },

  updateTask: async (id: number | string, task: any) => {
    const response = await apiCall(`/tasks/${id}`, 'PUT', mapUpdateTaskPayload(task))
    if (response.success && response.data) {
      return {
        ...response,
        data: normalizeTask(response.data),
      }
    }
    return response
  },

  getTaskProgress: async (taskId: number | string) => {
    const response = await apiCall(`/tasks/${taskId}/progress`)
    if (response.success && Array.isArray(response.data)) {
      return {
        ...response,
        data: response.data.map(normalizeTaskProgress),
      }
    }
    return response
  },

  submitTaskProgress: async (
    taskId: number | string,
    progress: { remarks: string; status?: string; createdBy?: string }
  ) => {
    const payload = {
      remarks: progress.remarks,
      status: progress.status ? toBackendStatus(progress.status) : undefined,
      createdBy: progress.createdBy || undefined,
    }
    const response = await apiCall(`/tasks/${taskId}/progress`, 'POST', payload)
    if (response.success && response.data) {
      return {
        ...response,
        data: {
          task: response.data?.task ? normalizeTask(response.data.task) : undefined,
          progress: response.data?.progress
            ? normalizeTaskProgress(response.data.progress)
            : undefined,
        },
      }
    }
    return response
  },

  deleteTask: async (id: number | string) => {
    return apiCall(`/tasks/${id}`, 'DELETE')
  },

  // ====== MASTER DATA ======
  getMasterData: async (category?: string) => {
    const response = category
      ? await masterDataCall(`/master-data/category/${category}`)
      : await masterDataCall('/master-data')

    if (response.success && Array.isArray(response.data) && response.data.length > 0) {
      return response
    }

    return {
      success: true,
      data: getMockMasterData(category),
      error: undefined,
      message: response.success
        ? 'Loaded master data from local fallback'
        : response.error || 'Loaded master data from local fallback',
    }
  },

  getMasterDataById: async (id: number) => {
    return masterDataCall(`/master-data/${id}`)
  },

  createMasterData: async (data: any) => {
    return masterDataCall('/master-data', 'POST', data)
  },

  updateMasterData: async (id: number, data: any) => {
    return masterDataCall(`/master-data/${id}`, 'PUT', data)
  },

  deleteMasterData: async (id: number) => {
    return masterDataCall(`/master-data/${id}`, 'DELETE')
  },

  // ====== USERS ======
  getUsers: async () => {
    const response = await apiCall('/users')
    if (response.success && Array.isArray(response.data)) {
      return {
        ...response,
        data: response.data.map(normalizeUser),
      }
    }
    return response
  },

  getUserById: async (id: number) => {
    const response = await apiCall(`/users/${id}`)
    if (response.success && response.data) {
      return {
        ...response,
        data: normalizeUser(response.data),
      }
    }
    return response
  },

  getUserByEmail: async (email: string) => {
    const response = await apiCall(`/users/email/${email}`)
    if (response.success && response.data) {
      return {
        ...response,
        data: normalizeUser(response.data),
      }
    }
    return response
  },

  getUsersByRole: async (role: string) => {
    const response = await apiCall(`/users/role/${toBackendRole(role)}`)
    if (response.success && Array.isArray(response.data)) {
      return {
        ...response,
        data: response.data.map(normalizeUser),
      }
    }
    return response
  },

  getUsersByDepartment: async (departmentId: number) => {
    const response = await apiCall(`/users/department/${departmentId}`)
    if (response.success && Array.isArray(response.data)) {
      return {
        ...response,
        data: response.data.map(normalizeUser),
      }
    }
    return response
  },

  createUser: async (user: any) => {
    return apiCall('/users', 'POST', user)
  },

  updateUser: async (id: number | string, user: any) => {
    const response = await apiCall(`/users/${id}`, 'PUT', user)
    if (response.success && response.data) {
      return {
        ...response,
        data: normalizeUser(response.data),
      }
    }
    return response
  },

  deleteUser: async (id: number) => {
    return apiCall(`/users/${id}`, 'DELETE')
  },

  // ====== DEPARTMENTS ======
  getDepartments: async () => {
    return apiCall('/departments')
  },

  getDepartmentById: async (id: number) => {
    return apiCall(`/departments/${id}`)
  },

  createDepartment: async (data: any) => {
    return apiCall('/departments', 'POST', data)
  },

  updateDepartment: async (id: number, data: any) => {
    return apiCall(`/departments/${id}`, 'PUT', data)
  },

  deleteDepartment: async (id: number) => {
    return apiCall(`/departments/${id}`, 'DELETE')
  },

  // ====== DESIGNATIONS ======
  getDesignations: async () => {
    return apiCall('/designations')
  },

  getDesignationById: async (id: number) => {
    return apiCall(`/designations/${id}`)
  },

  createDesignation: async (data: any) => {
    return apiCall('/designations', 'POST', data)
  },

  updateDesignation: async (id: number, data: any) => {
    return apiCall(`/designations/${id}`, 'PUT', data)
  },

  deleteDesignation: async (id: number) => {
    return apiCall(`/designations/${id}`, 'DELETE')
  },

  // ====== ESCALATIONS ======
  getEscalations: async () => {
    return apiCall('/escalations')
  },

  getEscalationById: async (id: number) => {
    return apiCall(`/escalations/${id}`)
  },

  getEscalationsByTask: async (taskId: number) => {
    return apiCall(`/escalations/task/${taskId}`)
  },

  getEscalationsByUser: async (userId: number) => {
    return apiCall(`/escalations/user/${userId}`)
  },

  getEscalationsByStatus: async (status: string) => {
    return apiCall(`/escalations/status/${status}`)
  },

  createEscalation: async (data: any) => {
    return apiCall('/escalations', 'POST', data)
  },

  updateEscalation: async (id: number, data: any) => {
    return apiCall(`/escalations/${id}`, 'PUT', data)
  },

  deleteEscalation: async (id: number) => {
    return apiCall(`/escalations/${id}`, 'DELETE')
  },
}
