import { Notification, Task, User } from '../types';

export interface NotificationConfig {
  email: boolean;
  sms: boolean;
  app: boolean;
}

export interface NotificationTemplate {
  subject: string;
  body: string;
  smsBody?: string;
}

class NotificationService {
  private config: NotificationConfig = {
    email: true,
    sms: true,
    app: true
  };

  setConfig(config: Partial<NotificationConfig>) {
    this.config = { ...this.config, ...config };
  }

  // Task assignment notifications
  async notifyTaskAssignment(task: Task, assignee: User) {
    const template = this.getTaskAssignmentTemplate(task, assignee);
    
    await Promise.all([
      this.config.email && this.sendEmail(assignee.email, template.subject, template.body),
      this.config.sms && assignee.phone && this.sendSMS(assignee.phone, template.smsBody || template.body),
      this.config.app && this.sendAppNotification(assignee.id, 'Task Assigned', template.body)
    ]);
  }

  // Task overdue notifications
  async notifyTaskOverdue(task: Task, assignee: User) {
    const template = this.getTaskOverdueTemplate(task, assignee);
    
    await Promise.all([
      this.config.email && this.sendEmail(assignee.email, template.subject, template.body),
      this.config.sms && assignee.phone && this.sendSMS(assignee.phone, template.smsBody || template.body),
      this.config.app && this.sendAppNotification(assignee.id, 'Task Overdue', template.body)
    ]);
  }

  // Task escalation notifications
  async notifyTaskEscalation(task: Task, escalatedTo: User, escalatedBy: User) {
    const template = this.getTaskEscalationTemplate(task, escalatedTo, escalatedBy);
    
    await Promise.all([
      this.config.email && this.sendEmail(escalatedTo.email, template.subject, template.body),
      this.config.sms && escalatedTo.phone && this.sendSMS(escalatedTo.phone, template.smsBody || template.body),
      this.config.app && this.sendAppNotification(escalatedTo.id, 'Task Escalated', template.body)
    ]);
  }

  // Task completion notifications
  async notifyTaskCompletion(task: Task, completedBy: User, createdBy: User) {
    const template = this.getTaskCompletionTemplate(task, completedBy);
    
    await Promise.all([
      this.config.email && this.sendEmail(createdBy.email, template.subject, template.body),
      this.config.sms && createdBy.phone && this.sendSMS(createdBy.phone, template.smsBody || template.body),
      this.config.app && this.sendAppNotification(createdBy.id, 'Task Completed', template.body)
    ]);
  }

  // Reminder notifications
  async sendReminder(task: Task, assignee: User, hoursUntilDeadline: number) {
    const template = this.getReminderTemplate(task, assignee, hoursUntilDeadline);
    
    await Promise.all([
      this.config.email && this.sendEmail(assignee.email, template.subject, template.body),
      this.config.sms && assignee.phone && this.sendSMS(assignee.phone, template.smsBody || template.body),
      this.config.app && this.sendAppNotification(assignee.id, 'Task Reminder', template.body)
    ]);
  }

  private getTaskAssignmentTemplate(task: Task, assignee: User): NotificationTemplate {
    const subject = `New Task Assigned: ${task.title}`;
    const body = `
Dear ${assignee.name},

You have been assigned a new task in the Karya-Vedh system.

Task Details:
- Title: ${task.title}
- Description: ${task.description}
- Priority: ${task.priority}
- Deadline: ${new Date(task.deadline).toLocaleDateString()}
- Zone: ${task.zone}
- Ward: ${task.ward}

Please log in to the system to acknowledge and start working on this task.

Best regards,
PCMC Karya-Vedh System
    `.trim();

    const smsBody = `New Task: ${task.title}. Priority: ${task.priority}. Deadline: ${new Date(task.deadline).toLocaleDateString()}. Login to Karya-Vedh system.`;

    return { subject, body, smsBody };
  }

  private getTaskOverdueTemplate(task: Task, assignee: User): NotificationTemplate {
    const subject = `URGENT: Task Overdue - ${task.title}`;
    const body = `
Dear ${assignee.name},

This is an urgent notification that your assigned task is now overdue.

Task Details:
- Title: ${task.title}
- Description: ${task.description}
- Priority: ${task.priority}
- Original Deadline: ${new Date(task.deadline).toLocaleDateString()}
- Days Overdue: Math.ceil((new Date().getTime() - new Date(task.deadline).getTime()) / (1000 * 60 * 60 * 24))

Please complete this task immediately or contact your supervisor if there are any issues.

Best regards,
PCMC Karya-Vedh System
    `.trim();

    const smsBody = `URGENT: Task "${task.title}" is overdue. Please complete immediately or contact your supervisor.`;

    return { subject, body, smsBody };
  }

  private getTaskEscalationTemplate(task: Task, escalatedTo: User, escalatedBy: User): NotificationTemplate {
    const subject = `Task Escalated: ${task.title}`;
    const body = `
Dear ${escalatedTo.name},

A task has been escalated to your attention.

Task Details:
- Title: ${task.title}
- Description: ${task.description}
- Priority: ${task.priority}
- Originally Assigned To: ${task.assigneeName}
- Escalated By: ${escalatedBy.name}
- Reason: Task not completed within expected timeline

Please review this task and take appropriate action.

Best regards,
PCMC Karya-Vedh System
    `.trim();

    const smsBody = `Task Escalated: "${task.title}" by ${escalatedBy.name}. Please review and take action.`;

    return { subject, body, smsBody };
  }

  private getTaskCompletionTemplate(task: Task, completedBy: User): NotificationTemplate {
    const subject = `Task Completed: ${task.title}`;
    const body = `
Dear Sir/Madam,

The following task has been completed:

Task Details:
- Title: ${task.title}
- Description: ${task.description}
- Completed By: ${completedBy.name} (${completedBy.designation})
- Completion Date: ${new Date().toLocaleDateString()}
- Priority: ${task.priority}

Please review the completed task and provide feedback if required.

Best regards,
PCMC Karya-Vedh System
    `.trim();

    const smsBody = `Task "${task.title}" completed by ${completedBy.name}. Please review and provide feedback.`;

    return { subject, body, smsBody };
  }

  private getReminderTemplate(task: Task, assignee: User, hoursUntilDeadline: number): NotificationTemplate {
    const urgency = hoursUntilDeadline <= 24 ? 'URGENT' : hoursUntilDeadline <= 48 ? 'IMPORTANT' : 'Reminder';
    const subject = `${urgency}: Task Deadline Approaching - ${task.title}`;
    const body = `
Dear ${assignee.name},

This is a ${urgency.toLowerCase()} notification that your task deadline is approaching.

Task Details:
- Title: ${task.title}
- Description: ${task.description}
- Priority: ${task.priority}
- Deadline: ${new Date(task.deadline).toLocaleDateString()}
- Time Remaining: ${hoursUntilDeadline} hours

Please ensure timely completion of this task.

Best regards,
PCMC Karya-Vedh System
    `.trim();

    const smsBody = `${urgency}: Task "${task.title}" deadline in ${hoursUntilDeadline} hours. Priority: ${task.priority}.`;

    return { subject, body, smsBody };
  }

  // Mock email service - in production, integrate with actual email service
  public async sendEmail(to: string, subject: string, body: string): Promise<void> {
    console.log('Sending Email:', { to, subject, body: body.substring(0, 100) + '...' });
    
    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // In production, use services like:
    // - Nodemailer with SMTP
    // - SendGrid
    // - AWS SES
    // - Gmail API
  }

  // Mock SMS service - in production, integrate with actual SMS service
  private async sendSMS(to: string, body: string): Promise<void> {
    console.log('Sending SMS:', { to, body });
    
    // Simulate SMS sending delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // In production, use services like:
    // - Twilio
    // - AWS SNS
    // - MessageBird
    // - Fast2SMS
  }

  // Mock app notification service - in production, use WebSocket or push notifications
  private async sendAppNotification(userId: string, title: string, body: string): Promise<void> {
    console.log('Sending App Notification:', { userId, title, body });
    
    // Store notification in database
    const notification: Omit<Notification, 'id' | 'createdAt'> = {
      userId,
      title,
      message: body,
      type: 'info',
      read: false
    };

    try {
      // In production, save to database and send via WebSocket
      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notification)
      });
    } catch (error) {
      console.error('Error saving notification:', error);
    }
  }

  // Get unread notifications for a user
  async getUnreadNotifications(userId: string): Promise<Notification[]> {
    try {
      const response = await fetch(`/api/notifications/user/${userId}/unread`);
      const notifications = await response.json();
      return notifications;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return [];
    }
  }

  // Mark notification as read
  async markAsRead(notificationId: string): Promise<void> {
    try {
      await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PUT'
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }
}

export const notificationService = new NotificationService();
