import { mongoEnvSchema } from "database";
import { z } from "zod";

export const env = mongoEnvSchema
  .extend({
    WS_PORT: z.coerce.number(),
    SERVER_ID: z.string(),
    LOG_LEVEL: z.string().default("info"),
    REDIS_HOST: z.string(),
    REDIS_PORT: z.coerce.number(),
    REDIS_PASSWORD: z.string(),
  })
  .parse(process.env);
