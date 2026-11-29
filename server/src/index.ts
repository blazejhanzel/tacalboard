import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import { join } from "node:path";
import { readFile } from "node:fs/promises";
import syncRoutes from "./routes/sync.js";
import statusRoutes from "./routes/status.js";

const app = Fastify({
  logger: true,
}).withTypeProvider<TypeBoxTypeProvider>();

let indexHtml: string | undefined;

try {
  indexHtml = (
    await readFile(
      join(process.cwd(), "..", "web", "dist", "index.html"),
      "utf-8",
    )
  ).replace(
    "</head>",
    `<script>window.__WORKING_MODE__ = "self-hosted";</script></head>`,
  );
} catch (error) {
  app.log.warn({ error }, "Frontend build not found");
}

await app.register(syncRoutes, {
  prefix: "/api/sync",
});

await app.register(statusRoutes, {
  prefix: "/api/status",
});

await app.register(fastifyStatic, {
  root: join(process.cwd(), "..", "web", "dist"),
  prefix: "/",
  index: false,
});

app.get("/", async (_request, reply) => {
  if (!indexHtml) {
    return reply.code(503).send();
  }

  return reply.type("text/html").send(indexHtml);
});

app.setNotFoundHandler((request, reply) => {
  const url = request.raw.url ?? "/";

  if (url === "/api" || url.startsWith("/api/")) {
    return reply.code(404).send({
      statusCode: 404,
      error: "Not Found",
      message: "Route not found",
    });
  }

  if (!indexHtml) {
    return reply.code(503).send({
      statusCode: 503,
      error: "Service Unavailable",
      message: "Frontend is not available",
    });
  }

  return reply.type("text/html").send(indexHtml);
});

await app.listen({
  port: Number(process.env.PORT ?? 8080),
  host: "0.0.0.0",
});
