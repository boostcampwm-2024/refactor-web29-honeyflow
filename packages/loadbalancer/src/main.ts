import { serve } from "@hono/node-server";
import { pino } from "pino";
import { createClient } from "redis";

import { createApp } from "./app.ts";
import { env } from "./env.ts";

const logger = pino({ level: env.LOG_LEVEL });

const redis = createClient({
  password: env.REDIS_PASSWORD,
  socket: { host: env.REDIS_HOST, port: env.REDIS_PORT },
});
redis.on("error", (error) => logger.error(error, "Redis 오류"));
await redis.connect();

const app = createApp({
  findConnectedServer: async (id) => {
    const connection = await redis.get(`ws:connection:${id}`);
    return connection ? (JSON.parse(connection).serverId ?? null) : null;
  },
  findIdleServer: async () => {
    // CPU 사용률이 점수인 정렬 집합이라 첫 번째가 가장 한가한 서버다.
    const [server] = await redis.zRange("server:system:metrics", 0, 0);
    return server ?? null;
  },
});

serve({ fetch: app.fetch, port: env.PORT }, ({ port }) => {
  logger.info(`로드밸런서 시작: ${port}`);
});
