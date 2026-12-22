import { z } from "zod";

export const env = z
  .object({
    PORT: z.coerce.number().default(4242),
    LOG_LEVEL: z.string().default("info"),
    REDIS_HOST: z.string(),
    REDIS_PORT: z.coerce.number(),
    REDIS_PASSWORD: z.string(),
  })
  .parse(process.env);
