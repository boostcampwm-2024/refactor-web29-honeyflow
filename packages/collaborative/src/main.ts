import type { Server } from "node:http";

import { serve } from "@hono/node-server";
import { connectMongo } from "database";
import { Hono } from "hono";
import { pino } from "pino";
import { createClient } from "redis";
import { WebSocketServer } from "ws";

import { env } from "./env.ts";
import { type DocType, persistence } from "./persistence.ts";
import { createRegistry } from "./registry.ts";
import { createRooms } from "./rooms.ts";

const LOAD_REPORT_INTERVAL = 10_000;
const POLICY_VIOLATION = 1008;

const logger = pino({ level: env.LOG_LEVEL });

const redis = createClient({
  password: env.REDIS_PASSWORD,
  socket: { host: env.REDIS_HOST, port: env.REDIS_PORT },
});
redis.on("error", (error) => logger.error(error, "Redis 오류"));
await Promise.all([redis.connect(), connectMongo(env)]);

const registry = createRegistry(redis, env.SERVER_ID);
const rooms = createRooms({
  persistence,
  onOpen: registry.register,
  onClose: registry.unregister,
  onError: (error, message) => logger.error(error, message),
});

const app = new Hono().get("/health", (c) => c.text("healthy"));
const server = serve({ fetch: app.fetch, port: env.WS_PORT }, ({ port }) => {
  logger.info(`협업 서버 시작: ${port}`);
});

const isDocType = (type?: string): type is DocType =>
  type === "space" || type === "note";

const sockets = new WebSocketServer({ server: server as Server });
sockets.on("connection", (connection, request) => {
  connection.on("error", (error) => logger.warn(error, "WebSocket 오류"));

  // /ws/<서버 ID>/<space|note>/<문서 ID>
  const { pathname } = new URL(request.url ?? "/", "ws://localhost");
  const [, , , type, id] = pathname.split("/");

  if (!isDocType(type) || !id) {
    connection.close(POLICY_VIOLATION, "유효하지 않은 URL 주소입니다.");
    return;
  }

  rooms.connect(connection, type, id);
});

const reportLoad = () =>
  registry
    .reportLoad()
    .catch((error) => logger.warn(error, "서버 상태 보고 실패"));
await reportLoad();
setInterval(reportLoad, LOAD_REPORT_INTERVAL);

for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.once(signal, async () => {
    logger.info("열린 문서를 저장하고 종료합니다.");
    await rooms.saveAll();
    process.exit(0);
  });
}
