const now = new Date().toISOString();

export const db = {
  users: [
    {
      id: "admin-1",
      email: "admin@pcmcindia.gov.in",
      name: "Admin User",
      role: "admin",
      designation: "System Administrator",
      department: "Administration",
      departmentId: "dept-0",
      createdAt: now
    },
    {
      id: "dmc-1",
      email: "dmc@pcmcindia.gov.in",
      name: "Amit Patel",
      role: "dmc",
      designation: "Deputy Municipal Commissioner",
      department: "Works",
      departmentId: "dept-1",
      createdAt: now
    },
    {
      id: "officer-1",
      email: "virender.singh@pcmcindia.gov.in",
      name: "Virender Singh",
      role: "officer",
      designation: "Senior Inspector",
      department: "Works",
      departmentId: "dept-1",
      assignedZones: ["Pimpri"],
      isActive: true,
      createdAt: now
    },
    {
      id: "officer-2",
      email: "neha.sharma@pcmcindia.gov.in",
      name: "Neha Sharma",
      role: "officer",
      designation: "Inspector",
      department: "Works",
      departmentId: "dept-1",
      assignedZones: ["Pimpri"],
      isActive: true,
      createdAt: now
    }
  ],
  departments: [
    {
      id: "dept-1",
      name: "Works Department",
      code: "WORKS",
      isActive: true,
      createdAt: now
    },
    {
      id: "dept-2",
      name: "Health Department",
      code: "HEALTH",
      isActive: true,
      createdAt: now
    }
  ],
  designations: [
    {
      id: "desg-1",
      name: "Senior Inspector",
      code: "SNR_INSP",
      departmentId: "dept-1",
      isActive: true,
      createdAt: now
    },
    {
      id: "desg-2",
      name: "Inspector",
      code: "INSP",
      departmentId: "dept-1",
      isActive: true,
      createdAt: now
    }
  ],
  masterData: [
    {
      id: "md-1",
      key: "PCMC_NAME",
      value: "Pimpri Chinchwad Municipal Corporation",
      category: "SYSTEM",
      description: "Official name of the organization",
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "md-2",
      key: "ADMIN_EMAIL",
      value: "admin@pcmcindia.gov.in",
      category: "CONTACT",
      description: "System admin email",
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "md-3",
      key: "TASK_CATEGORY_ROAD_MAINTENANCE",
      value: "Road Maintenance",
      category: "TASK_CATEGORY",
      description: "Task category for road and pavement work",
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "md-4",
      key: "TASK_CATEGORY_WATER_SUPPLY",
      value: "Water Supply",
      category: "TASK_CATEGORY",
      description: "Task category for water distribution and pipeline issues",
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "md-5",
      key: "TASK_CATEGORY_SANITATION",
      value: "Sanitation",
      category: "TASK_CATEGORY",
      description: "Task category for sanitation and cleanliness work",
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "md-6",
      key: "TASK_CATEGORY_INSPECTION",
      value: "Inspection",
      category: "TASK_CATEGORY",
      description: "Task category for inspection and monitoring",
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "md-7",
      key: "TASK_CATEGORY_PUBLIC_GRIEVANCE",
      value: "Public Grievance",
      category: "TASK_CATEGORY",
      description: "Task category for public grievance handling",
      isActive: true,
      createdAt: now,
      updatedAt: now
    }
  ],
  tasks: [
    {
      id: "task-1",
      title: "Pothole Repair on Main Road",
      description: "Repair potholes near Pimpri entrance",
      assigneeId: "officer-1",
      assigneeName: "Virender Singh",
      assigneeDesignation: "Senior Inspector",
      category: "Road Maintenance",
      priority: "High",
      status: "In Progress",
      deadline: now,
      zone: "Pimpri",
      ward: "Ward 1",
      createdBy: "dmc-1",
      createdAt: now,
      updatedAt: now
    }
  ],
  taskProgress: [
    {
      id: "prog-1",
      taskId: "task-1",
      remarks: "Site inspection completed. Repair crew mobilized.",
      status: "In Progress",
      createdBy: "officer-1",
      createdAt: now
    }
  ],
  escalations: [
    {
      id: "esc-1",
      taskId: "task-1",
      userId: "dmc-1",
      level: "L1",
      daysOverdue: 2,
      escalatedTo: "amc-1",
      escalatedToRole: "amc",
      reason: "Task is not completed within expected SLA.",
      status: "Open",
      createdAt: now
    }
  ],
  zones: [
    {
      id: "zone-1",
      name: "Pimpri",
      code: "PIM",
      isActive: true,
      createdAt: now
    },
    {
      id: "zone-2",
      name: "Chinchwad",
      code: "CHI",
      isActive: true,
      createdAt: now
    },
    {
      id: "zone-3",
      name: "Bhosari",
      code: "BHO",
      isActive: true,
      createdAt: now
    }
  ],
  wards: [
    {
      id: "ward-1",
      name: "Ward 1 - Pimpri",
      code: "PIM-W1",
      zoneId: "zone-1",
      isActive: true,
      createdAt: now
    },
    {
      id: "ward-2",
      name: "Ward 2 - Pimpri",
      code: "PIM-W2",
      zoneId: "zone-1",
      isActive: true,
      createdAt: now
    },
    {
      id: "ward-3",
      name: "Ward 1 - Chinchwad",
      code: "CHI-W1",
      zoneId: "zone-2",
      isActive: true,
      createdAt: now
    },
    {
      id: "ward-4",
      name: "Ward 1 - Bhosari",
      code: "BHO-W1",
      zoneId: "zone-3",
      isActive: true,
      createdAt: now
    }
  ],
  userWardMappings: [
    {
      id: "uwm-1",
      userId: "officer-1",
      wardId: "ward-1",
      isActive: true,
      createdAt: now
    },
    {
      id: "uwm-2",
      userId: "officer-1",
      wardId: "ward-2",
      isActive: true,
      createdAt: now
    },
    {
      id: "uwm-3",
      userId: "officer-2",
      wardId: "ward-1",
      isActive: true,
      createdAt: now
    }
  ]
};

export const idCounters = {
  task: 2,
  taskProgress: 2,
  user: 3,
  masterData: 7,
  department: 3,
  designation: 3,
  escalation: 2,
  zone: 4,
  ward: 5,
  userWardMapping: 4
};
