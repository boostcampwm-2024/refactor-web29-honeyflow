import { createRoute, z } from "@hono/zod-openapi";
import { HTTPException } from "hono/http-exception";

import {
  createRouter,
  errorSchema,
  GUEST_USER_ID,
  jsonBody,
  jsonContent,
} from "../openapi.ts";
import {
  countSpaces,
  createSpace,
  deleteSpace,
  getBreadcrumb,
  hasSpace,
  MAX_SPACES,
  updateSpace,
} from "../space.ts";

const tags = ["space"];
const params = z.object({ id: z.string() });
const spaceInput = z.object({
  userId: z.literal(GUEST_USER_ID),
  spaceName: z.string().min(1),
  parentContextNodeId: z.string().nullish(),
});
const spaceSchema = z.object({
  id: z.string(),
  name: z.string(),
  userId: z.string(),
  parentSpaceId: z.string().nullish(),
});
const notFound = jsonContent(errorSchema, "존재하지 않는 스페이스");

const throwNotFound = () => {
  throw new HTTPException(404, { message: "존재하지 않는 스페이스입니다." });
};

export const spaceRoutes = createRouter()
  .openapi(
    createRoute({
      method: "get",
      path: "/breadcrumb/{id}",
      tags,
      summary: "스페이스 경로 조회",
      request: { params },
      responses: {
        200: jsonContent(
          z.array(z.object({ name: z.string(), url: z.string() })),
          "최상위 스페이스부터의 경로"
        ),
      },
    }),
    async (c) => c.json(await getBreadcrumb(c.req.valid("param").id), 200)
  )
  .openapi(
    createRoute({
      method: "get",
      path: "/{id}",
      tags,
      summary: "스페이스 존재 여부 조회",
      request: { params },
      responses: { 200: jsonContent(z.boolean(), "존재 여부") },
    }),
    async (c) => c.json(await hasSpace(c.req.valid("param").id), 200)
  )
  .openapi(
    createRoute({
      method: "put",
      path: "/{id}",
      tags,
      summary: "스페이스 수정",
      request: { params, ...jsonBody(spaceInput) },
      responses: { 200: jsonContent(spaceSchema, "수정 성공"), 404: notFound },
    }),
    async (c) => {
      const { id } = c.req.valid("param");
      const space = await updateSpace(id, c.req.valid("json"));
      return c.json(space ?? throwNotFound(), 200);
    }
  )
  .openapi(
    createRoute({
      method: "delete",
      path: "/{id}",
      tags,
      summary: "스페이스와 하위 항목 삭제",
      request: { params },
      responses: { 200: jsonContent(z.boolean(), "삭제 성공"), 404: notFound },
    }),
    async (c) => {
      const isDeleted = await deleteSpace(c.req.valid("param").id);
      return c.json(isDeleted || throwNotFound(), 200);
    }
  );

export const spaceV2Routes = createRouter().openapi(
  createRoute({
    method: "post",
    path: "/",
    tags,
    summary: "스페이스 생성",
    request: jsonBody(spaceInput),
    responses: {
      201: jsonContent(z.object({ urlPath: z.string() }), "생성 성공"),
      400: jsonContent(errorSchema, "잘못된 요청"),
      404: jsonContent(errorSchema, "존재하지 않는 부모 스페이스"),
    },
  }),
  async (c) => {
    const input = c.req.valid("json");
    const parentId = input.parentContextNodeId;

    if ((await countSpaces(input.userId)) >= MAX_SPACES) {
      throw new HTTPException(400, { message: "스페이스 최대 생성한도 초과" });
    }
    if (parentId && !(await hasSpace(parentId))) {
      throw new HTTPException(404, {
        message: "부모 스페이스가 존재하지 않습니다.",
      });
    }

    const { id } = await createSpace(input);
    return c.json({ urlPath: id }, 201);
  }
);
