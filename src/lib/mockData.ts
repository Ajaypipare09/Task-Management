// Mock data for the application
import type {
  User,
  Task,
  Officer,
  Department,
  Zone,
  Ward,
  TaskCategory,
  PerformanceMetrics,
  MasterData,
} from '@/types'

// Mock Users for different roles
export const mockUsers: Record<string, User> = {
  admin: {
    id: 'admin-1',
    email: 'admin@pcmcindia.gov.in',
    name: 'Admin User',
    role: 'admin',
    designation: 'System Administrator',
    createdAt: new Date().toISOString(),
  },
  mc: {
    id: 'mc-1',
    email: 'mc@pcmcindia.gov.in',
    name: 'Dr. Rajesh Kumar',
    role: 'mc',
    designation: 'Municipal Commissioner',
    department: 'Administration',
    createdAt: new Date().toISOString(),
  },
  amc: {
    id: 'amc-1',
    email: 'amc@pcmcindia.gov.in',
    name: 'Priya Sharma',
    role: 'amc',
    designation: 'Additional Municipal Commissioner',
    department: 'Works',
    assignedZones: ['Pimpri', 'Chinchwad'],
    createdAt: new Date().toISOString(),
  },
  dmc: {
    id: 'dmc-1',
    email: 'dmc@pcmcindia.gov.in',
    name: 'Amit Patel',
    role: 'dmc',
    designation: 'Deputy Municipal Commissioner',
    department: 'Works',
    assignedZones: ['Pimpri'],
    createdAt: new Date().toISOString(),
  },
  officer: {
    id: 'officer-1',
    email: 'officer@pcmcindia.gov.in',
    name: 'Virender Singh',
    role: 'officer',
    designation: 'Senior Inspector',
    department: 'Works',
    assignedZones: ['Pimpri'],
    createdAt: new Date().toISOString(),
  },
}

// Mock Departments
export const mockDepartments: Department[] = [
  {
    id: 'dept-1',
    name: 'Works Department',
    code: 'WORKS',
    headId: 'amc-1',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'dept-2',
    name: 'Health Department',
    code: 'HEALTH',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'dept-3',
    name: 'Revenue Department',
    code: 'REVENUE',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'dept-4',
    name: 'Planning & Development',
    code: 'PND',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
]

// Mock Zones & Wards
export const mockZones: Zone[] = [
  {
    id: 'zone-1',
    name: 'Pimpri',
    code: 'PIM',
    wards: [
      {
        id: 'ward-1',
        name: 'Ward 1',
        code: 'PIM-01',
        zoneId: 'zone-1',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'ward-2',
        name: 'Ward 2',
        code: 'PIM-02',
        zoneId: 'zone-1',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'ward-3',
        name: 'Ward 3',
        code: 'PIM-03',
        zoneId: 'zone-1',
        createdAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'zone-2',
    name: 'Chinchwad',
    code: 'CHI',
    wards: [
      {
        id: 'ward-4',
        name: 'Ward 4',
        code: 'CHI-01',
        zoneId: 'zone-2',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'ward-5',
        name: 'Ward 5',
        code: 'CHI-02',
        zoneId: 'zone-2',
        createdAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'zone-3',
    name: 'Bhosari',
    code: 'BHO',
    wards: [
      {
        id: 'ward-6',
        name: 'Ward 6',
        code: 'BHO-01',
        zoneId: 'zone-3',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'ward-7',
        name: 'Ward 7',
        code: 'BHO-02',
        zoneId: 'zone-3',
        createdAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
  },
]

// Mock Task Categories
export const mockTaskCategories: TaskCategory[] = [
  {
    id: 'cat-1',
    name: 'Road Maintenance',
    code: 'ROAD_MAINT',
    description: 'Road repairs and maintenance',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat-2',
    name: 'Water Supply',
    code: 'WATER',
    description: 'Water supply related tasks',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat-3',
    name: 'Sanitation',
    code: 'SANIT',
    description: 'Sanitation and cleanliness',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat-4',
    name: 'Public Grievance',
    code: 'PUB_GRV',
    description: 'Public grievance redressal',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat-5',
    name: 'Inspection',
    code: 'INSP',
    description: 'Regular inspections',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat-6',
    name: 'Documentation',
    code: 'DOC',
    description: 'Documentation and records',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
]

// NEW: Mock MasterData
export const mockMasterData: MasterData[] = [
  {
    id: 'md-1',
    key: 'PCMC_NAME',
    value: 'Pimpri Chinchwad Municipal Corporation',
    category: 'SYSTEM',
    description: 'Official name of the organization',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'md-2',
    key: 'ADMIN_EMAIL',
    value: 'admin@pcmcindia.gov.in',
    category: 'CONTACT',
    description: 'System administrator contact email',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'md-3',
    key: 'TASK_CATEGORY_ROAD_MAINTENANCE',
    value: 'Road Maintenance',
    category: 'TASK_CATEGORY',
    description: 'Task category for road and pavement work',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'md-4',
    key: 'TASK_CATEGORY_WATER_SUPPLY',
    value: 'Water Supply',
    category: 'TASK_CATEGORY',
    description: 'Task category for water distribution and pipeline issues',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'md-5',
    key: 'TASK_CATEGORY_SANITATION',
    value: 'Sanitation',
    category: 'TASK_CATEGORY',
    description: 'Task category for sanitation and cleanliness work',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'md-6',
    key: 'TASK_CATEGORY_INSPECTION',
    value: 'Inspection',
    category: 'TASK_CATEGORY',
    description: 'Task category for inspection and monitoring',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'md-7',
    key: 'TASK_CATEGORY_PUBLIC_GRIEVANCE',
    value: 'Public Grievance',
    category: 'TASK_CATEGORY',
    description: 'Task category for public grievance handling',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'md-3',
    key: 'EMERGENCY_PHONE',
    value: '020-12345678',
    category: 'CONTACT',
    description: '24/7 emergency contact number',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'md-4',
    key: 'TASK_ESCALATION_DAYS_L1',
    value: '3',
    category: 'CONFIGURATION',
    description: 'Days overdue for Level 1 escalation',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'md-5',
    key: 'TASK_ESCALATION_DAYS_L2',
    value: '7',
    category: 'CONFIGURATION',
    description: 'Days overdue for Level 2 escalation',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'md-6',
    key: 'DEFAULT_DEPARTMENT',
    value: 'Works Department',
    category: 'DEFAULTS',
    description: 'Default department for new tasks',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'md-7',
    key: 'PIMPRI_COORDINATES',
    value: '18.6298,73.8029',
    category: 'LOCATION',
    description: 'Geographic coordinates for Pimpri zone',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'md-8',
    key: 'INACTIVE',
    value: '0',
    category: 'STATUS',
    description: 'Inactive status code',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'md-9',
    key: 'DEPARTMENT_HEAD_AMC',
    value: 'Additional Municipal Commissioner',
    category: 'HIERARCHY',
    description: 'Head of department role',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

// Mock Officers
export const mockOfficers: Officer[] = [
  {
    id: 'officer-1',
    name: 'Virender Singh',
    designation: 'Senior Inspector',
    department: 'Works',
    email: 'virender.singh@pcmcindia.gov.in',
    phone: '9876543210',
    assignedZones: ['Pimpri'],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'officer-2',
    name: 'Neha Sharma',
    designation: 'Inspector',
    department: 'Works',
    email: 'neha.sharma@pcmcindia.gov.in',
    phone: '9876543211',
    assignedZones: ['Pimpri'],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'officer-3',
    name: 'Rajesh Kumar',
    designation: 'Senior Inspector',
    department: 'Works',
    email: 'rajesh.kumar@pcmcindia.gov.in',
    phone: '9876543212',
    assignedZones: ['Chinchwad'],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'officer-4',
    name: 'Priya Patel',
    designation: 'Inspector',
    department: 'Health',
    email: 'priya.patel@pcmcindia.gov.in',
    phone: '9876543213',
    assignedZones: ['Chinchwad'],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'officer-5',
    name: 'Arun Reddy',
    designation: 'Senior Inspector',
    department: 'Health',
    email: 'arun.reddy@pcmcindia.gov.in',
    phone: '9876543214',
    assignedZones: ['Bhosari'],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'officer-6',
    name: 'Ananya Das',
    designation: 'Inspector',
    department: 'Works',
    email: 'ananya.das@pcmcindia.gov.in',
    phone: '9876543215',
    assignedZones: ['Bhosari'],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'officer-7',
    name: 'Vikram Gupta',
    designation: 'Senior Inspector',
    department: 'Revenue',
    email: 'vikram.gupta@pcmcindia.gov.in',
    phone: '9876543216',
    assignedZones: ['Pimpri', 'Chinchwad'],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'officer-8',
    name: 'Sneha Verma',
    designation: 'Inspector',
    department: 'Planning & Development',
    email: 'sneha.verma@pcmcindia.gov.in',
    phone: '9876543217',
    assignedZones: ['Bhosari'],
    isActive: true,
    createdAt: new Date().toISOString(),
  },
]

// ... rest of existing mock data unchanged (mockTasks, generateAdditionalMockTasks, etc.) ...

// Mock Tasks
const now = new Date()
const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000)
const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)

export const mockTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Pothole Repair on Main Road',
    description: 'Fill and repair 5 major potholes on Main Road near Pimpri entrance',
    assigneeId: 'officer-1',
    assigneeName: 'Virender Singh',
    assigneeDesignation: 'Senior Inspector',
    category: 'Road Maintenance',
    priority: 'Critical',
    status: 'In Progress',
    deadline: tomorrow.toISOString(),
    zone: 'Pimpri',
    ward: 'Ward 1',
    createdBy: 'dmc-1',
    createdAt: yesterday.toISOString(),
    updatedAt: new Date().toISOString(),
  },
  // ... (keep all existing mockTasks entries)
  {
    id: 'task-10',
    title: 'Power Line Inspection',
    description: 'Inspect and document condition of power lines in public areas',
    assigneeId: 'officer-2',
    assigneeName: 'Neha Sharma',
    assigneeDesignation: 'Inspector',
    category: 'Inspection',
    priority: 'High',
    status: 'On Hold',
    deadline: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    zone: 'Pimpri',
    ward: 'Ward 2',
    createdBy: 'dmc-1',
    createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

// Add more tasks to reach 20-25
export const generateAdditionalMockTasks = (): Task[] => {
  const categories = mockTaskCategories.map((c) => c.name)
  const statuses: Task['status'][] = [
    'Pending',
    'In Progress',
    'Completed',
    'Overdue',
    'On Hold',
  ]
  const priorities: Task['priority'][] = ['Critical', 'High', 'Medium', 'Low']
  const zones = mockZones.map((z) => z.name)
  const wards = mockZones.flatMap((z) =>
    z.wards.map((w) => ({ name: w.name, zone: z.name }))
  )

  const tasks: Task[] = []
  const titles = [
    'Traffic Signal Repair',
    'Park Maintenance',
    'Footpath Repair',
    'Tree Plantation Drive',
    'Waste Management Audit',
    'Emergency Response Drill',
    'Community Awareness Program',
    'Building Permit Inspection',
    'Tax Collection Drive',
    'Census Data Verification',
    'Street Light Installation',
    'Water Quality Testing',
  ]

  for (let i = 0; i < 15; i++) {
    const randomOfficer =
      mockOfficers[Math.floor(Math.random() * mockOfficers.length)]
    const randomWard = wards[Math.floor(Math.random() * wards.length)]
    const randomCategory =
      categories[Math.floor(Math.random() * categories.length)]
    const randomStatus =
      statuses[Math.floor(Math.random() * statuses.length)]
    const randomPriority =
      priorities[Math.floor(Math.random() * priorities.length)]

    const daysOffset = Math.floor(Math.random() * 20) - 10
    const deadline = new Date(now.getTime() + daysOffset * 24 * 60 * 60 * 1000)

    tasks.push({
      id: `task-${11 + i}`,
      title: titles[i % titles.length] + ` (${i + 1})`,
      description: `Task assignment for ${randomOfficer.designation} in ${randomWard.zone}`,
      assigneeId: randomOfficer.id,
      assigneeName: randomOfficer.name,
      assigneeDesignation: randomOfficer.designation,
      category: randomCategory,
      priority: randomPriority,
      status: randomStatus,
      deadline: deadline.toISOString(),
      zone: randomWard.zone,
      ward: randomWard.name,
      createdBy: 'dmc-1',
      createdAt: new Date(
        now.getTime() - Math.random() * 14 * 24 * 60 * 60 * 1000
      ).toISOString(),
      updatedAt: new Date().toISOString(),
    })
  }

  return tasks
}

// Helper function to get today's date
function today(): Date {
  const date = new Date()
  date.setHours(23, 59, 59, 999)
  return date
}

// Mock Performance Metrics
export const generateMockPerformanceMetrics = (): PerformanceMetrics[] => {
  return mockOfficers.map((officer) => {
    const totalTasks = Math.floor(Math.random() * 30) + 10
    const completedTasks = Math.floor(totalTasks * (0.4 + Math.random() * 0.5))
    const completionRate = Math.round((completedTasks / totalTasks) * 100)
    const avgTAT = Math.floor(Math.random() * 10) + 3
    const overdueTasks = Math.floor(totalTasks * (0.1 + Math.random() * 0.15))
    const reworkCount = Math.floor(totalTasks * (0.05 + Math.random() * 0.1))

    // Score calculation: (completion% * 0.4) + (tat_efficiency * 0.3) + (rework_reduction * 0.3)
    const tatEfficiency = Math.max(0, 100 - avgTAT * 5)
    const reworkReduction = Math.max(0, 100 - reworkCount * 10)
    const score = Math.round(
      completionRate * 0.4 + tatEfficiency * 0.3 + reworkReduction * 0.3
    )

    const trend: 'up' | 'down' | 'stable' = ['up', 'down', 'stable'][
      Math.floor(Math.random() * 3)
    ] as 'up' | 'down' | 'stable'

    return {
      officerId: officer.id,
      officerName: officer.name,
      totalTasks,
      completedTasks,
      completionRate,
      avgTAT,
      overdueTasks,
      reworkCount,
      score,
      trend,
    }
  })
}

// Monthly performance data (last 6 months)
export const generateMockMonthlyData = () => {
  const months = [
    'August',
    'September',
    'October',
    'November',
    'December',
    'January',
  ]
  return months.map((month, index) => ({
    month,
    completionRate: Math.floor(60 + Math.random() * 35),
    taskCount: Math.floor(80 + Math.random() * 40),
  }))
}

// Department performance data
export const generateMockDepartmentPerformance = () => {
  return mockDepartments
    .filter((d) => d.isActive)
    .map((dept) => {
      const assigned = Math.floor(Math.random() * 100) + 40
      const completed = Math.floor(assigned * (0.6 + Math.random() * 0.3))
      const overdue = Math.floor(assigned * (0.05 + Math.random() * 0.15))
      const completionRate = Math.round((completed / assigned) * 100)

      return {
        id: dept.id,
        name: dept.name,
        assigned,
        completed,
        overdue,
        completionRate,
        score: completionRate > 80 ? 'Excellent' : completionRate > 60 ? 'Good' : 'Needs Improvement',
      }
    })
}
