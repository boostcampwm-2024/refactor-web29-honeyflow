import { serve } from "@hono/node-server";
import { connectMongo } from "database";
import { pino } from "pino";

import { createApp } from "./app.ts";
import { env } from "./env.ts";

const logger = pino({ level: env.LOG_LEVEL });

await connectMongo(env);

const app = createApp((error) => logger.error(error, "처리하지 못한 오류"));

serve({ fetch: app.fetch, port: env.PORT }, ({ port }) => {
  logger.info(`API 서버 시작: ${port}`);
});
