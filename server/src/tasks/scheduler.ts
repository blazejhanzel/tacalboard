import cron from "node-cron";
import { cleanupTrashedEntities } from "./cleanupTrashedEntities.js";

export function initializeScheduler() {
  cron.schedule(
    "0 3 * * *",
    async () => {
      await cleanupTrashedEntities();
    },
    {
      timezone: "Europe/Warsaw", // TODO: Set as environment variable or other config
    },
  );
}
