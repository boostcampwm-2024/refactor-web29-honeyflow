import { createRoute, z } from "@hono/zod-openapi";
import { HTTPException } from "hono/http-exception";

import { createNote, deleteNote, hasNote } from "../note.ts";
import {
  createRouter,
  errorSchema,
  GUEST_USER_ID,
  jsonBody,
  jsonContent,
} from "../openapi.ts";
import { hasSpace } from "../space.ts";

const tags = ["note"];
const params = z.object({ id: z.string() });

export const noteRoutes = createRouter()
  .openapi(
    createRoute({
      method: "post",
      path: "/",
      tags,
      summary: "노트 생성",
      request: jsonBody(
        z.object({
          userId: z.literal(GUEST_USER_ID),
          noteName: z.string().min(1),
          spaceId: z.string().min(1),
        })
      ),
      responses: {
        201: jsonContent(z.object({ urlPath: z.string() }), "생성 성공"),
        400: jsonContent(errorSchema, "잘못된 요청"),
        404: jsonContent(errorSchema, "존재하지 않는 스페이스"),
      },
    }),
    async (c) => {
      const { userId, noteName, spaceId } = c.req.valid("json");

      if (!(await hasSpace(spaceId))) {
        throw new HTTPException(404, {
          message: "존재하지 않는 스페이스입니다.",
        });
      }

      const { id } = await createNote(userId, noteName);
      return c.json({ urlPath: id }, 201);
    }
  )
  .openapi(
    createRoute({
      method: "get",
      path: "/{id}",
      tags,
      summary: "노트 존재 여부 조회",
      request: { params },
      responses: { 200: jsonContent(z.boolean(), "존재 여부") },
    }),
    async (c) => c.json(await hasNote(c.req.valid("param").id), 200)
  )
  .openapi(
    createRoute({
      method: "delete",
      path: "/{id}",
      tags,
      summary: "노트와 버전 삭제",
      request: { params },
      responses: {
        200: jsonContent(z.boolean(), "삭제 성공"),
        404: jsonContent(errorSchema, "존재하지 않는 노트"),
      },
    }),
    async (c) => {
      if (!(await deleteNote(c.req.valid("param").id))) {
        throw new HTTPException(404, { message: "노트가 존재하지 않습니다." });
      }
      return c.json(true, 200);
    }
  );
