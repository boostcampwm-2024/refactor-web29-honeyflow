import { createRoute, z } from "@hono/zod-openapi";
import { createNoteVersion } from "database";
import { HTTPException } from "hono/http-exception";

import { hasNote } from "../note.ts";
import {
  getNoteVersion,
  getNoteVersions,
  isYjsState,
  toSummary,
} from "../noteVersion.ts";
import {
  createRouter,
  errorSchema,
  jsonBody,
  jsonContent,
} from "../openapi.ts";

const tags = ["note"];
const noteParams = z.object({ noteId: z.string() });
const content = z
  .string()
  .min(1)
  .openapi({ description: "base64로 인코딩한 Yjs 문서 상태" });
const summarySchema = z.object({
  hash: z.string().openapi({ description: "SHA-1 해시" }),
  createdAt: z.iso.datetime(),
});

export const noteVersionRoutes = createRouter()
  .openapi(
    createRoute({
      method: "get",
      path: "/{noteId}/versions",
      tags,
      summary: "노트 버전 목록 조회(최신순)",
      request: { params: noteParams },
      responses: { 200: jsonContent(z.array(summarySchema), "버전 목록") },
    }),
    async (c) => c.json(await getNoteVersions(c.req.valid("param").noteId), 200)
  )
  .openapi(
    createRoute({
      method: "get",
      path: "/{noteId}/versions/{hash}",
      tags,
      summary: "노트 버전 조회",
      request: { params: noteParams.extend({ hash: z.string() }) },
      responses: {
        200: jsonContent(summarySchema.extend({ content }), "버전"),
        404: jsonContent(errorSchema, "존재하지 않는 버전"),
      },
    }),
    async (c) => {
      const { noteId, hash } = c.req.valid("param");
      const version = await getNoteVersion(noteId, hash);

      if (!version) {
        throw new HTTPException(404, {
          message: "노트 버전이 존재하지 않습니다.",
        });
      }
      return c.json(version, 200);
    }
  )
  .openapi(
    createRoute({
      method: "post",
      path: "/{noteId}/versions",
      tags,
      summary: "노트 버전 저장",
      request: {
        params: noteParams,
        ...jsonBody(z.object({ content: content.refine(isYjsState) })),
      },
      responses: {
        201: jsonContent(summarySchema, "저장 성공"),
        400: jsonContent(errorSchema, "잘못된 요청"),
        404: jsonContent(errorSchema, "존재하지 않는 노트"),
      },
    }),
    async (c) => {
      const { noteId } = c.req.valid("param");

      if (!(await hasNote(noteId))) {
        throw new HTTPException(404, { message: "노트가 존재하지 않습니다." });
      }

      const { content } = c.req.valid("json");
      return c.json(toSummary(await createNoteVersion(noteId, content)), 201);
    }
  );
