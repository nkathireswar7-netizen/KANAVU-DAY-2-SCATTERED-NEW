import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, "../data");
fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, "react-day2.sqlite"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    department TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS task_progress (
    task_id TEXT PRIMARY KEY,
    completed INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

const count = db.prepare("SELECT COUNT(*) AS count FROM employees").get().count;
if (count === 0) {
  const insert = db.prepare(
    "INSERT INTO employees (name, role, department) VALUES (?, ?, ?)"
  );
  const seed = db.transaction(() => {
    insert.run("Aarav Kumar", "Frontend Developer", "Engineering");
    insert.run("Maya Singh", "Product Designer", "Design");
    insert.run("Ishaan Patel", "Data Analyst", "Analytics");
  });
  seed();
}

export default db;
