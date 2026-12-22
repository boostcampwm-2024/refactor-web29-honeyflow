import { z } from "zod";

export const env = z
  .object({
    PORT: z.coerce.number().default(4242),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .catch("info"),
    REDIS_HOST: z.string(),
    REDIS_PORT: z.coerce.number(),
    REDIS_PASSWORD: z.string(),
  })
  .parse(process.env);
