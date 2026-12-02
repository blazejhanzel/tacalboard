import { FastifyPluginAsync } from "fastify";
import { getDatabaseVersion } from "#/database/index.js";

const statusRoutes: FastifyPluginAsync = async (app) => {
  app.get("/", async (_request, reply) => {
    reply.header("Cache-Control", "no-store");

    return {
      status: "ok",
      database: {
        version: getDatabaseVersion(),
      },
      workingMode: "self-hosted",
    };
  });
};

export default statusRoutes;
