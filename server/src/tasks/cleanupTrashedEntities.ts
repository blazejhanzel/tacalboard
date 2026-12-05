import { db } from "#/database/connection.js";

const TRASH_RETENTION_PERIOD = 30 * 24 * 60 * 60 * 1000; // 30 days

export async function cleanupTrashedEntities() {
  const expirationDate = new Date(
    Date.now() - TRASH_RETENTION_PERIOD,
  ).toISOString();

  db.exec("BEGIN TRANSACTION");
  console.error("Running trash cleanup task…");

  try {
    db.prepare(
      `
        INSERT INTO sync_operations (operation, entity_type, entity_id)
        SELECT 'delete', 'note', id
        FROM notes
        WHERE trashed_at IS NOT NULL
          AND trashed_at <= ?;
      `,
    ).run(expirationDate);

    db.prepare(
      `
        DELETE FROM notes
        WHERE trashed_at IS NOT NULL
          AND trashed_at <= ?;
      `,
    ).run(expirationDate);
    db.exec("COMMIT");
  } catch (error) {
    console.error("Failed to clean up trash:", error);
    db.exec("ROLLBACK");
  }
}
