import { db } from "../connection.js";

export function setup() {
  db.exec(`ALTER TABLE notes ADD COLUMN trashed_at TEXT;`);
  db.exec(`ALTER TABLE notes ADD COLUMN pinned_at TEXT;`);
}
