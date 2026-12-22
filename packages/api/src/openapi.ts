import { OpenAPIHono, z } from "@hono/zod-openapi";
import { HTTPException } from "hono/http-exception";

export const GUEST_USER_ID = "honeyflow";

/** 스키마 검증에 실패하면 다른 오류와 같은 형식의 400으로 응답한다. */
export function createRouter() {
  return new OpenAPIHono({
    defaultHook: (result) => {
      if (!result.success) {
        throw new HTTPException(400, { message: "잘못된 요청입니다." });
      }
    },
  });
}

export function jsonContent<T extends z.ZodType>(
  schema: T,
  description: string
) {
  return { content: { "application/json": { schema } }, description };
}

export function jsonBody<T extends z.ZodType>(schema: T) {
  return {
    body: { content: { "application/json": { schema } }, required: true },
  };
}

export const errorSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
});
