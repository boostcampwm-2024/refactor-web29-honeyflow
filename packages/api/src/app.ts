import { swaggerUI } from "@hono/swagger-ui";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";

import { createRouter } from "./openapi.ts";
import { benchmarkRoutes } from "./routes/benchmark.ts";
import { noteRoutes } from "./routes/note.ts";
import { noteVersionRoutes } from "./routes/noteVersion.ts";
import { spaceRoutes, spaceV2Routes } from "./routes/space.ts";

const ALLOWED_ORIGINS = [
  "http://www.honeyflow.life",
  "https://www.honeyflow.life",
  "http://localhost",
];

// 노트 버전 저장 요청에는 Yjs 문서 상태가 통째로 들어온다. nginx.conf의 한도와 맞춘다.
const MAX_BODY_SIZE = 5 * 1024 * 1024;

export function createApp(onError: (error: Error) => void) {
  const app = createRouter();

  app.onError((error, c) => {
    if (error instanceof HTTPException) {
      const { status, message } = error;
      return c.json({ statusCode: status, message }, status);
    }

    onError(error);
    return c.json({ statusCode: 500, message: "Internal server error" }, 500);
  });

  app.notFound((c) => c.json({ statusCode: 404, message: "Not Found" }, 404));

  app.use(
    "/api/*",
    cors({
      origin: ALLOWED_ORIGINS,
      allowMethods: ["GET", "POST", "PUT", "DELETE"],
      allowHeaders: ["Content-Type", "Authorization"],
      credentials: true,
    }),
    bodyLimit({
      maxSize: MAX_BODY_SIZE,
      onError: () => {
        throw new HTTPException(413, { message: "요청이 너무 큽니다." });
      },
    })
  );

  app.get("/health", (c) => c.text("healthy"));

  app.route("/api/v1/space", spaceRoutes);
  app.route("/api/v2/space", spaceV2Routes);
  app.route("/api/v1/note", noteRoutes);
  app.route("/api/v1/note", noteVersionRoutes);
  app.route("/api/v1/test", benchmarkRoutes);

  app.doc("/api-docs-json", {
    openapi: "3.0.0",
    info: { title: "Honeyflow API", version: "2.0" },
  });
  app.get("/api-docs", swaggerUI({ url: "/api-docs-json" }));

  return app;
}
