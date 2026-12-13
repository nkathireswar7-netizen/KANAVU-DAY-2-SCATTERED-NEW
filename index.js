import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import db from "./db.js";

const app = express();
const PORT = 7071;
const here = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "100kb" }));

const TASK_IDS = [
  "counter", "login", "employees", "tabs",
  "password", "characters", "clock"
];

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "React Lab API", database: "connected" });
});

app.get("/api/employees", (_req, res) => {
  const employees = db.prepare(
    "SELECT id, name, role, department, created_at AS createdAt FROM employees ORDER BY id DESC"
  ).all();
  res.json({ employees });
});

app.post("/api/employees", (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  const role = String(req.body?.role ?? "").trim();
  const department = String(req.body?.department ?? "").trim();

  if (!name || !role || !department) {
    return res.status(400).json({ error: "Name, role and department are required." });
  }
  if (name.length > 70 || role.length > 70 || department.length > 40) {
    return res.status(400).json({ error: "One or more fields are too long." });
  }

  const result = db.prepare(
    "INSERT INTO employees (name, role, department) VALUES (?, ?, ?)"
  ).run(name, role, department);

  const employee = db.prepare(
    "SELECT id, name, role, department, created_at AS createdAt FROM employees WHERE id = ?"
  ).get(result.lastInsertRowid);

  res.status(201).json({ employee });
});

app.delete("/api/employees/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid employee ID." });
  }
  const result = db.prepare("DELETE FROM employees WHERE id = ?").run(id);
  if (!result.changes) return res.status(404).json({ error: "Employee not found." });
  res.json({ ok: true, deletedId: id });
});

app.get("/api/progress", (_req, res) => {
  const rows = db.prepare(
    "SELECT task_id AS taskId, completed FROM task_progress"
  ).all();
  const completed = rows.filter(row => row.completed === 1).map(row => row.taskId);
  res.json({ completed });
});

app.put("/api/progress/:taskId", (req, res) => {
  const taskId = req.params.taskId;
  if (!TASK_IDS.includes(taskId)) {
    return res.status(404).json({ error: "Unknown task." });
  }
  const completed = Boolean(req.body?.completed) ? 1 : 0;
  db.prepare(`
    INSERT INTO task_progress (task_id, completed, updated_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(task_id) DO UPDATE SET
      completed = excluded.completed,
      updated_at = CURRENT_TIMESTAMP
  `).run(taskId, completed);
  res.json({ taskId, completed: Boolean(completed) });
});

app.use((err, _req, res, _next) => {
  console.error("API error:", err);
  res.status(500).json({ error: "The server could not complete that request." });
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`\n  React Lab API: http://127.0.0.1:${PORT}`);
  console.log("  SQLite database: data/react-day2.sqlite");
  console.log("  API status: http://127.0.0.1:7071/api/health\n");
});
