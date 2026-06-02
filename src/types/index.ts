export type UserRole = 'admin' | 'mc' | 'amc' | 'dmc' | 'officer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  designation: string;
  department?: string;
  phone?: string;
  assignedZones?: string[];
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  assigneeName: string;
  assigneeDesignation: string;
  category: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Completed' | 'Overdue' | 'On Hold' | 'Rework Required';
  deadline: string;
  zone: string;
  ward: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  attachments?: string[];
  remarks?: string;
  photoUrl?: string;
  geoTag?: { lat: number; lng: number };
}

export interface Officer {
  id: string;
  name: string;
  designation: string;
  department: string;
  email: string;
  phone?: string;
  assignedZones?: string[];
  isActive: boolean;
  createdAt: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  headId?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Zone {
  id: string;
  name: string;
  code: string;
  wards: Ward[];
  createdAt: string;
}

export interface Ward {
  id: string;
  name: string;
  code: string;
  zoneId: string;
  createdAt: string;
}

export interface TaskCategory {
  id: string;
  name: string;
  code: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  read: boolean;
  createdAt: string;
}

export interface Escalation {
  id: string;
  taskId: string;
  level: 'L1' | 'L2' | 'L3';
  daysOverdue: number;
  escalatedTo: string;
  escalatedToRole: UserRole;
  reason: string;
  createdAt: string;
}

export interface PerformanceMetrics {
  officerId: string;
  officerName: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  avgTAT: number;
  overdueTasks: number;
  reworkCount: number;
  score: number;
  trend: 'up' | 'down' | 'stable';
}

export interface MasterData {
  id: string;
  key: string;
  value: string;
  category: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserWardMapping {
  id: string;
  userId: string;
  wardId: string;
  isActive: boolean;
  createdAt: string;
}
