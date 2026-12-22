import { createRoute, z } from "@hono/zod-openapi";

import { benchmarkRead, benchmarkWrite } from "../benchmark/index.ts";
import { createRouter, jsonContent } from "../openapi.ts";

const params = z.object({
  operation: z.enum(["read", "write"]),
  target: z.enum(["space", "note"]),
});

export const benchmarkRoutes = createRouter().openapi(
  createRoute({
    method: "get",
    path: "/{operation}/{target}",
    tags: ["test"],
    summary: "MySQL과 MongoDB 성능 비교",
    request: { params },
    responses: {
      200: jsonContent(
        z.object({
          mysqlDuration: z.number(),
          mongoDuration: z.number(),
          difference: z.number(),
        }),
        "1000회 실행에 걸린 시간(ms)"
      ),
    },
  }),
  async (c) => {
    const { operation, target } = c.req.valid("param");
    const run = operation === "read" ? benchmarkRead : benchmarkWrite;
    return c.json(await run(target), 200);
  }
);
