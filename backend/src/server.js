import cors from "cors";
import express from "express";
import morgan from "morgan";
import { db } from "./data.js";
import { findById, nextId, normalizePriority, normalizeStatus, removeById } from "./utils.js";

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "karya-vedh-backend",
    timestamp: new Date().toISOString()
  });
});

// Tasks
app.get("/api/tasks", (_req, res) => {
  res.json(db.tasks);
});

app.get("/api/tasks/user/:userId", (req, res) => {
  const { userId } = req.params;
  const items = db.tasks.filter(
    (task) => String(task.assigneeId) === String(userId) || String(task.createdBy) === String(userId)
  );
  res.json(items);
});

app.get("/api/tasks/status/:status", (req, res) => {
  const requested = String(req.params.status).toLowerCase();
  const items = db.tasks.filter((task) => String(task.status).toLowerCase() === requested);
  res.json(items);
});

app.get("/api/tasks/:id/progress", (req, res) => {
  const task = findById(db.tasks, req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });

  const items = db.taskProgress.filter((entry) => String(entry.taskId) === String(req.params.id));
  return res.json(items);
});

app.post("/api/tasks/:id/progress", (req, res) => {
  const task = findById(db.tasks, req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });

  const body = req.body || {};
  const remarks = String(body.remarks || body.comment || body.description || "").trim();
  if (!remarks) {
    return res.status(400).json({ error: "remarks is required" });
  }

  const requestedStatusRaw = body.status || body.taskStatus || "";
  const nextStatus = requestedStatusRaw
    ? normalizeStatus(requestedStatusRaw)
    : task.status === "Pending"
      ? "In Progress"
      : task.status;

  const progressEntry = {
    id: nextId("taskProgress", "prog"),
    taskId: String(task.id),
    remarks,
    status: nextStatus,
    createdBy: body.createdBy || body.userId || "system",
    createdAt: new Date().toISOString()
  };

  db.taskProgress.unshift(progressEntry);
  task.remarks = remarks;
  task.status = nextStatus;
  task.updatedAt = new Date().toISOString();
  if (nextStatus === "Completed") {
    task.completedAt = new Date().toISOString();
  }

  return res.status(201).json({ task, progress: progressEntry });
});

app.get("/api/tasks/:id", (req, res) => {
  const task = findById(db.tasks, req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });
  return res.json(task);
});

app.post("/api/tasks", (req, res) => {
  const body = req.body || {};
  if (!body.title) return res.status(400).json({ error: "title is required" });

  const assigneeId = body.assigneeId || body.assignee || body?.assignedTo?.id || "";
  const assigneeUser = db.users.find((u) => String(u.id) === String(assigneeId));

  const task = {
    id: nextId("task", "task"),
    title: body.title,
    description: body.description || "",
    assigneeId,
    assigneeName: body.assigneeName || assigneeUser?.name || "",
    assigneeDesignation: body.assigneeDesignation || assigneeUser?.designation || "",
    category: body.category || "General",
    priority: normalizePriority(body.priority),
    status: normalizeStatus(body.status),
    deadline: body.deadline || body.dueDate || new Date().toISOString(),
    zone: body.zone || "",
    ward: body.ward || "",
    createdBy: body.createdBy || "system",
    attachments: body.attachments || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.tasks.unshift(task);
  res.status(201).json(task);
});

app.put("/api/tasks/:id", (req, res) => {
  const task = findById(db.tasks, req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });

  const updates = { ...req.body };
  if (updates.priority) updates.priority = normalizePriority(updates.priority);
  if (updates.status) updates.status = normalizeStatus(updates.status);
  updates.updatedAt = new Date().toISOString();

  Object.assign(task, updates);
  return res.json(task);
});

app.delete("/api/tasks/:id", (req, res) => {
  const removed = removeById(db.tasks, req.params.id);
  if (!removed) return res.status(404).json({ error: "Task not found" });
  return res.json({ message: "Task deleted", id: removed.id });
});

// Master Data
app.get("/api/master-data", (_req, res) => {
  res.json(db.masterData);
});

app.get("/api/master-data/category/:category", (req, res) => {
  const category = String(req.params.category).toLowerCase();
  const items = db.masterData.filter((item) => String(item.category).toLowerCase() === category);
  res.json(items);
});

app.get("/api/master-data/:id", (req, res) => {
  const item = findById(db.masterData, req.params.id);
  if (!item) return res.status(404).json({ error: "Master data not found" });
  return res.json(item);
});

app.post("/api/master-data", (req, res) => {
  const body = req.body || {};
  if (!body.key || !body.value || !body.category) {
    return res.status(400).json({ error: "key, value and category are required" });
  }

  const item = {
    id: nextId("masterData", "md"),
    key: body.key,
    value: body.value,
    category: body.category,
    description: body.description || "",
    isActive: body.isActive ?? true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.masterData.unshift(item);
  return res.status(201).json(item);
});

app.put("/api/master-data/:id", (req, res) => {
  const item = findById(db.masterData, req.params.id);
  if (!item) return res.status(404).json({ error: "Master data not found" });
  Object.assign(item, req.body || {}, { updatedAt: new Date().toISOString() });
  return res.json(item);
});

app.delete("/api/master-data/:id", (req, res) => {
  const removed = removeById(db.masterData, req.params.id);
  if (!removed) return res.status(404).json({ error: "Master data not found" });
  return res.json({ message: "Master data deleted", id: removed.id });
});

// Users
app.get("/api/users", (_req, res) => {
  res.json(db.users);
});

app.get("/api/users/email/:email", (req, res) => {
  const email = String(req.params.email).toLowerCase();
  const user = db.users.find((u) => String(u.email).toLowerCase() === email);
  if (!user) return res.status(404).json({ error: "User not found" });
  return res.json(user);
});

app.get("/api/users/role/:role", (req, res) => {
  const role = String(req.params.role).toLowerCase();
  const users = db.users.filter((u) => String(u.role).toLowerCase() === role);
  res.json(users);
});

app.get("/api/users/department/:departmentId", (req, res) => {
  const departmentId = String(req.params.departmentId);
  const users = db.users.filter(
    (u) => String(u.departmentId) === departmentId || String(u.department) === departmentId
  );
  res.json(users);
});

app.get("/api/users/:id", (req, res) => {
  const user = findById(db.users, req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  return res.json(user);
});

app.post("/api/users", (req, res) => {
  const body = req.body || {};
  if (!body.email || !body.name || !body.role) {
    return res.status(400).json({ error: "name, email and role are required" });
  }
  const user = {
    id: nextId("user", "user"),
    ...body,
    createdAt: body.createdAt || new Date().toISOString()
  };
  db.users.unshift(user);
  return res.status(201).json(user);
});

app.put("/api/users/:id", (req, res) => {
  const user = findById(db.users, req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  Object.assign(user, req.body || {});
  return res.json(user);
});

app.delete("/api/users/:id", (req, res) => {
  const removed = removeById(db.users, req.params.id);
  if (!removed) return res.status(404).json({ error: "User not found" });
  return res.json({ message: "User deleted", id: removed.id });
});

// Departments
app.get("/api/departments", (_req, res) => {
  res.json(db.departments);
});

app.get("/api/departments/:id", (req, res) => {
  const item = findById(db.departments, req.params.id);
  if (!item) return res.status(404).json({ error: "Department not found" });
  return res.json(item);
});

app.post("/api/departments", (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.code) return res.status(400).json({ error: "name and code are required" });
  const item = {
    id: nextId("department", "dept"),
    ...body,
    isActive: body.isActive ?? true,
    createdAt: new Date().toISOString()
  };
  db.departments.unshift(item);
  return res.status(201).json(item);
});

app.put("/api/departments/:id", (req, res) => {
  const item = findById(db.departments, req.params.id);
  if (!item) return res.status(404).json({ error: "Department not found" });
  Object.assign(item, req.body || {});
  return res.json(item);
});

app.delete("/api/departments/:id", (req, res) => {
  const removed = removeById(db.departments, req.params.id);
  if (!removed) return res.status(404).json({ error: "Department not found" });
  return res.json({ message: "Department deleted", id: removed.id });
});

// Designations
app.get("/api/designations", (_req, res) => {
  res.json(db.designations);
});

app.get("/api/designations/:id", (req, res) => {
  const item = findById(db.designations, req.params.id);
  if (!item) return res.status(404).json({ error: "Designation not found" });
  return res.json(item);
});

app.post("/api/designations", (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.code) return res.status(400).json({ error: "name and code are required" });
  const item = {
    id: nextId("designation", "desg"),
    ...body,
    isActive: body.isActive ?? true,
    createdAt: new Date().toISOString()
  };
  db.designations.unshift(item);
  return res.status(201).json(item);
});

app.put("/api/designations/:id", (req, res) => {
  const item = findById(db.designations, req.params.id);
  if (!item) return res.status(404).json({ error: "Designation not found" });
  Object.assign(item, req.body || {});
  return res.json(item);
});

app.delete("/api/designations/:id", (req, res) => {
  const removed = removeById(db.designations, req.params.id);
  if (!removed) return res.status(404).json({ error: "Designation not found" });
  return res.json({ message: "Designation deleted", id: removed.id });
});

// Escalations
app.get("/api/escalations", (_req, res) => {
  res.json(db.escalations);
});

app.get("/api/escalations/task/:taskId", (req, res) => {
  const taskId = String(req.params.taskId);
  const items = db.escalations.filter((item) => String(item.taskId) === taskId);
  res.json(items);
});

app.get("/api/escalations/user/:userId", (req, res) => {
  const userId = String(req.params.userId);
  const items = db.escalations.filter(
    (item) => String(item.userId) === userId || String(item.escalatedTo) === userId
  );
  res.json(items);
});

app.get("/api/escalations/status/:status", (req, res) => {
  const status = String(req.params.status).toLowerCase();
  const items = db.escalations.filter((item) => String(item.status).toLowerCase() === status);
  res.json(items);
});

app.get("/api/escalations/:id", (req, res) => {
  const item = findById(db.escalations, req.params.id);
  if (!item) return res.status(404).json({ error: "Escalation not found" });
  return res.json(item);
});

app.post("/api/escalations", (req, res) => {
  const body = req.body || {};
  if (!body.taskId) return res.status(400).json({ error: "taskId is required" });
  const item = {
    id: nextId("escalation", "esc"),
    status: "Open",
    createdAt: new Date().toISOString(),
    ...body
  };
  db.escalations.unshift(item);
  return res.status(201).json(item);
});

app.put("/api/escalations/:id", (req, res) => {
  const item = findById(db.escalations, req.params.id);
  if (!item) return res.status(404).json({ error: "Escalation not found" });
  Object.assign(item, req.body || {});
  return res.json(item);
});

app.delete("/api/escalations/:id", (req, res) => {
  const removed = removeById(db.escalations, req.params.id);
  if (!removed) return res.status(404).json({ error: "Escalation not found" });
  return res.json({ message: "Escalation deleted", id: removed.id });
});

// Zones
app.get("/api/zones", (_req, res) => {
  res.json(db.zones);
});

app.get("/api/zones/:id", (req, res) => {
  const zone = findById(db.zones, req.params.id);
  if (!zone) return res.status(404).json({ error: "Zone not found" });
  return res.json(zone);
});

app.post("/api/zones", (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.code) return res.status(400).json({ error: "name and code are required" });
  const zone = {
    id: nextId("zone", "zone"),
    name: body.name,
    code: body.code,
    wards: body.wards || [],
    isActive: body.isActive ?? true,
    createdAt: new Date().toISOString()
  };
  db.zones.unshift(zone);
  return res.status(201).json(zone);
});

app.put("/api/zones/:id", (req, res) => {
  const zone = findById(db.zones, req.params.id);
  if (!zone) return res.status(404).json({ error: "Zone not found" });
  Object.assign(zone, req.body || {});
  return res.json(zone);
});

app.delete("/api/zones/:id", (req, res) => {
  const removed = removeById(db.zones, req.params.id);
  if (!removed) return res.status(404).json({ error: "Zone not found" });
  return res.json({ message: "Zone deleted", id: removed.id });
});

// Wards
app.get("/api/wards", (_req, res) => {
  res.json(db.wards);
});

app.get("/api/wards/zone/:zoneId", (req, res) => {
  const zoneId = String(req.params.zoneId);
  const items = db.wards.filter((ward) => String(ward.zoneId) === zoneId);
  res.json(items);
});

app.get("/api/wards/:id", (req, res) => {
  const ward = findById(db.wards, req.params.id);
  if (!ward) return res.status(404).json({ error: "Ward not found" });
  return res.json(ward);
});

app.post("/api/wards", (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.code || !body.zoneId) {
    return res.status(400).json({ error: "name, code and zoneId are required" });
  }
  const ward = {
    id: nextId("ward", "ward"),
    name: body.name,
    code: body.code,
    zoneId: body.zoneId,
    isActive: body.isActive ?? true,
    createdAt: new Date().toISOString()
  };
  db.wards.unshift(ward);
  return res.status(201).json(ward);
});

app.put("/api/wards/:id", (req, res) => {
  const ward = findById(db.wards, req.params.id);
  if (!ward) return res.status(404).json({ error: "Ward not found" });
  Object.assign(ward, req.body || {});
  return res.json(ward);
});

app.delete("/api/wards/:id", (req, res) => {
  const removed = removeById(db.wards, req.params.id);
  if (!removed) return res.status(404).json({ error: "Ward not found" });
  return res.json({ message: "Ward deleted", id: removed.id });
});

// User Ward Mappings
app.get("/api/user-ward-mappings", (_req, res) => {
  res.json(db.userWardMappings);
});

app.get("/api/user-ward-mappings/user/:userId", (req, res) => {
  const userId = String(req.params.userId);
  const items = db.userWardMappings.filter((mapping) => String(mapping.userId) === userId);
  res.json(items);
});

app.get("/api/user-ward-mappings/ward/:wardId", (req, res) => {
  const wardId = String(req.params.wardId);
  const items = db.userWardMappings.filter((mapping) => String(mapping.wardId) === wardId);
  res.json(items);
});

app.post("/api/user-ward-mappings", (req, res) => {
  const body = req.body || {};
  if (!body.userId || !body.wardId) {
    return res.status(400).json({ error: "userId and wardId are required" });
  }
  const mapping = {
    id: nextId("userWardMapping", "uwm"),
    userId: body.userId,
    wardId: body.wardId,
    isActive: body.isActive ?? true,
    createdAt: new Date().toISOString()
  };
  db.userWardMappings.unshift(mapping);
  return res.status(201).json(mapping);
});

app.delete("/api/user-ward-mappings/:id", (req, res) => {
  const removed = removeById(db.userWardMappings, req.params.id);
  if (!removed) return res.status(404).json({ error: "User ward mapping not found" });
  return res.json({ message: "User ward mapping deleted", id: removed.id });
});

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend API running at http://localhost:${PORT}/api`);
});
