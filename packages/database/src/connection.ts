import mongoose from "mongoose";
import { z } from "zod";

export const mongoEnvSchema = z.object({
  MONGO_HOST: z.string(),
  MONGO_USER: z.string(),
  MONGO_PASSWORD: z.string(),
  MONGO_DB: z.string(),
});

export function connectMongo(env: z.infer<typeof mongoEnvSchema>) {
  return mongoose.connect(`mongodb://${env.MONGO_HOST}:27017`, {
    dbName: env.MONGO_DB,
    user: env.MONGO_USER,
    pass: env.MONGO_PASSWORD,
    authSource: "admin",
    authMechanism: "SCRAM-SHA-256",
  });
}
