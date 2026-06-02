import { Task, User, Escalation } from '../types';
import { notificationService } from './notifications';

export interface EscalationRule {
  id: string;
  name: string;
  priority: string;
  hoursOverdue: number;
  escalateToRole: string;
  isActive: boolean;
}

export interface EscalationConfig {
  enabled: boolean;
  checkInterval: number; // minutes
  rules: EscalationRule[];
}

class EscalationService {
  private config: EscalationConfig = {
    enabled: true,
    checkInterval: 60, // Check every hour
    rules: [
      {
        id: 'critical-24h',
        name: 'Critical Tasks - 24 Hours',
        priority: 'Critical',
        hoursOverdue: 24,
        escalateToRole: 'amc',
        isActive: true
      },
      {
        id: 'high-48h',
        name: 'High Priority - 48 Hours',
        priority: 'High',
        hoursOverdue: 48,
        escalateToRole: 'amc',
        isActive: true
      },
      {
        id: 'medium-72h',
        name: 'Medium Priority - 72 Hours',
        priority: 'Medium',
        hoursOverdue: 72,
        escalateToRole: 'dmc',
        isActive: true
      },
      {
        id: 'low-120h',
        name: 'Low Priority - 120 Hours',
        priority: 'Low',
        hoursOverdue: 120,
        escalateToRole: 'dmc',
        isActive: true
      }
    ]
  };

  private intervalId: NodeJS.Timeout | null = null;

  startAutoEscalation() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }

    if (!this.config.enabled) {
      console.log('Auto-escalation is disabled');
      return;
    }

    console.log('Starting auto-escalation service...');
    
    // Run immediately on start
    this.checkOverdueTasks();
    
    // Set up recurring checks
    this.intervalId = setInterval(() => {
      this.checkOverdueTasks();
    }, this.config.checkInterval * 60 * 1000); // Convert minutes to milliseconds
  }

  stopAutoEscalation() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('Auto-escalation service stopped');
    }
  }

  updateConfig(config: Partial<EscalationConfig>) {
    this.config = { ...this.config, ...config };
    
    // Restart service with new config
    if (this.intervalId) {
      this.stopAutoEscalation();
      this.startAutoEscalation();
    }
  }

  private async checkOverdueTasks() {
    try {
      console.log('Checking for overdue tasks...');
      
      // Get all tasks
      const tasksResponse = await fetch('/api/tasks');
      const tasks: Task[] = await tasksResponse.json();
      
      // Get all users
      const usersResponse = await fetch('/api/users');
      const users: User[] = await usersResponse.json();
      
      // Get existing escalations
      const escalationsResponse = await fetch('/api/escalations');
      const existingEscalations: Escalation[] = await escalationsResponse.json();
      
      const now = new Date();
      
      for (const task of tasks) {
        // Skip completed tasks
        if (task.status === 'Completed') {
          continue;
        }
        
        const deadline = new Date(task.deadline);
        const hoursOverdue = (now.getTime() - deadline.getTime()) / (1000 * 60 * 60);
        
        if (hoursOverdue <= 0) {
          continue; // Task is not overdue
        }
        
        // Check if task already has escalation for this level
        const existingEscalation = existingEscalations.find(e => 
          e.taskId === task.id && 
          e.status === 'Open'
        );
        
        // Find applicable escalation rules
        const applicableRules = this.config.rules.filter(rule => 
          rule.isActive && 
          rule.priority === task.priority &&
          hoursOverdue >= rule.hoursOverdue
        );
        
        if (applicableRules.length === 0) {
          continue;
        }
        
        // Get the most urgent rule (lowest hours threshold)
        const rule = applicableRules.reduce((prev, current) => 
          prev.hoursOverdue < current.hoursOverdue ? prev : current
        );
        
        // Check if this escalation level already exists
        const alreadyEscalated = existingEscalation && 
          existingEscalation.escalatedToRole === rule.escalateToRole;
        
        if (alreadyEscalated) {
          continue;
        }
        
        // Find users to escalate to
        const escalateToUsers = users.filter(user => 
          user.role === rule.escalateToRole
        );
        
        if (escalateToUsers.length === 0) {
          console.warn(`No users found with role: ${rule.escalateToRole}`);
          continue;
        }
        
        const assignee = users.find(u => u.id === task.assigneeId);
        const escalatedTo = escalateToUsers[0]; // Escalate to first available user
        
        // Create escalation record
        await this.createEscalation(task, assignee, escalatedTo, rule, hoursOverdue);
        
        // Send notifications
        await this.sendEscalationNotifications(task, assignee, escalatedTo, rule, hoursOverdue);
        
        console.log(`Task ${task.id} escalated to ${escalatedTo.name} (${rule.name})`);
      }
      
    } catch (error) {
      console.error('Error in auto-escalation check:', error);
    }
  }

  private async createEscalation(
    task: Task, 
    assignee: User | undefined, 
    escalatedTo: User, 
    rule: EscalationRule,
    hoursOverdue: number
  ) {
    const escalation: Omit<Escalation, 'id' | 'createdAt'> = {
      taskId: task.id,
      userId: assignee?.id || 'unknown',
      level: this.getEscalationLevel(rule.escalateToRole),
      daysOverdue: Math.ceil(hoursOverdue / 24),
      escalatedTo: escalatedTo.id,
      escalatedToRole: rule.escalateToRole,
      reason: `Task overdue by ${Math.ceil(hoursOverdue)} hours. Rule: ${rule.name}`,
      status: 'Open'
    };

    try {
      const response = await fetch('/api/escalations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(escalation)
      });
      
      if (!response.ok) {
        throw new Error('Failed to create escalation record');
      }
    } catch (error) {
      console.error('Error creating escalation:', error);
    }
  }

  private async sendEscalationNotifications(
    task: Task,
    assignee: User | undefined,
    escalatedTo: User,
    rule: EscalationRule,
    hoursOverdue: number
  ) {
    try {
      // Notify the escalated-to user
      await notificationService.notifyTaskEscalation(
        task, 
        escalatedTo, 
        assignee || { id: 'unknown', name: 'Unknown', email: '', role: 'officer', designation: '', createdAt: '' }
      );
      
      // Send urgent notification to assignee if exists
      if (assignee) {
        await notificationService.notifyTaskOverdue(task, assignee);
      }
      
      // Send critical delay notification to all DMCs if critical task
      if (task.priority === 'Critical' && hoursOverdue >= 24) {
        const dmcUsers = await this.getUsersByRole('dmc');
        for (const dmc of dmcUsers) {
          await this.sendCriticalDelayNotification(task, dmc, hoursOverdue);
        }
      }
      
    } catch (error) {
      console.error('Error sending escalation notifications:', error);
    }
  }

  private async sendCriticalDelayNotification(task: Task, dmc: User, hoursOverdue: number) {
    const subject = `CRITICAL DELAY: ${task.title}`;
    const body = `
Dear ${dmc.name},

CRITICAL TASK DELAY NOTIFICATION

Task Details:
- Title: ${task.title}
- Description: ${task.description}
- Priority: ${task.priority}
- Assigned To: ${task.assigneeName}
- Deadline: ${new Date(task.deadline).toLocaleDateString()}
- Hours Overdue: ${Math.ceil(hoursOverdue)}

This critical task is significantly overdue and requires immediate attention.

Please take appropriate action to ensure task completion.

Best regards,
PCMC Karya-Vedh System
    `.trim();

    try {
      await notificationService.sendEmail(dmc.email, subject, body);
      if (dmc.phone) {
        await notificationService.sendSMS(dmc.phone, `CRITICAL DELAY: Task "${task.title}" is ${Math.ceil(hoursOverdue)}h overdue. Immediate action required.`);
      }
    } catch (error) {
      console.error('Error sending critical delay notification:', error);
    }
  }

  private async getUsersByRole(role: string): Promise<User[]> {
    try {
      const response = await fetch(`/api/users/role/${role}`);
      return await response.json();
    } catch (error) {
      console.error(`Error fetching users with role ${role}:`, error);
      return [];
    }
  }

  private getEscalationLevel(role: string): 'L1' | 'L2' | 'L3' {
    switch (role) {
      case 'dmc': return 'L1';
      case 'amc': return 'L2';
      case 'mc': return 'L3';
      default: return 'L1';
    }
  }

  // Manual escalation trigger
  async triggerManualEscalation(taskId: string, reason: string, escalatedToRole: string) {
    try {
      // Get task details
      const taskResponse = await fetch(`/api/tasks/${taskId}`);
      const task: Task = await taskResponse.json();
      
      // Get users
      const usersResponse = await fetch('/api/users');
      const users: User[] = await usersResponse.json();
      
      const assignee = users.find(u => u.id === task.assigneeId);
      const escalateToUsers = users.filter(u => u.role === escalatedToRole);
      
      if (escalateToUsers.length === 0) {
        throw new Error(`No users found with role: ${escalatedToRole}`);
      }
      
      const escalatedTo = escalateToUsers[0];
      const hoursOverdue = (new Date().getTime() - new Date(task.deadline).getTime()) / (1000 * 60 * 60);
      
      // Create escalation
      const escalation: Omit<Escalation, 'id' | 'createdAt'> = {
        taskId,
        userId: assignee?.id || 'unknown',
        level: this.getEscalationLevel(escalatedToRole),
        daysOverdue: Math.ceil(hoursOverdue / 24),
        escalatedTo: escalatedTo.id,
        escalatedToRole,
        reason: `Manual escalation: ${reason}`,
        status: 'Open'
      };
      
      await fetch('/api/escalations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(escalation)
      });
      
      // Send notifications
      await notificationService.notifyTaskEscalation(task, escalatedTo, assignee || users[0]);
      
      console.log(`Manual escalation triggered for task ${taskId}`);
      
    } catch (error) {
      console.error('Error triggering manual escalation:', error);
      throw error;
    }
  }

  // Get escalation statistics
  async getEscalationStats() {
    try {
      const [tasksResponse, escalationsResponse] = await Promise.all([
        fetch('/api/tasks'),
        fetch('/api/escalations')
      ]);
      
      const tasks: Task[] = await tasksResponse.json();
      const escalations: Escalation[] = await escalationsResponse.json();
      
      const openEscalations = escalations.filter(e => e.status === 'Open');
      const escalatedTasks = tasks.filter(t => escalations.some(e => e.taskId === t.id));
      
      return {
        totalTasks: tasks.length,
        escalatedTasks: escalatedTasks.length,
        openEscalations: openEscalations.length,
        escalationRate: tasks.length > 0 ? Math.round((escalatedTasks.length / tasks.length) * 100) : 0,
        byPriority: {
          Critical: escalatedTasks.filter(t => t.priority === 'Critical').length,
          High: escalatedTasks.filter(t => t.priority === 'High').length,
          Medium: escalatedTasks.filter(t => t.priority === 'Medium').length,
          Low: escalatedTasks.filter(t => t.priority === 'Low').length
        }
      };
      
    } catch (error) {
      console.error('Error getting escalation stats:', error);
      return null;
    }
  }
}

export const escalationService = new EscalationService();
