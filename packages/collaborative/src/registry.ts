import type { RedisClientType } from "redis";

import { getCpuUsage } from "./cpuUsage.ts";

const METRICS_KEY = "server:system:metrics";
const METRICS_TTL_SECONDS = 15;

const getConnectionKey = (id: string) => `ws:connection:${id}`;

/** 로드밸런서가 접속할 서버를 고를 때 읽는 정보를 Redis에 남긴다. */
export function createRegistry(
  redis: Pick<RedisClientType, "set" | "del" | "zAdd" | "expire">,
  serverId: string
) {
  return {
    register: (id: string) =>
      redis.set(getConnectionKey(id), JSON.stringify({ serverId })),
    unregister: (id: string) => redis.del(getConnectionKey(id)),
    reportLoad: async () => {
      await redis.zAdd(METRICS_KEY, { score: getCpuUsage(), value: serverId });
      await redis.expire(METRICS_KEY, METRICS_TTL_SECONDS);
    },
  };
}
