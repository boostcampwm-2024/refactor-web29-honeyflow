import { afterEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";

vi.mock("./env.ts", () => ({ env: {} }));
vi.mock("./space.ts", () => ({
  MAX_SPACES: 2,
  countSpaces: vi.fn(async () => 0),
  createSpace: vi.fn(async () => ({ id: "new-space" })),
  deleteSpace: vi.fn(async (id: string) => id === "space"),
  getBreadcrumb: vi.fn(async () => [{ name: "루트", url: "root" }]),
  hasSpace: vi.fn(async (id: string) => id === "space"),
  updateSpace: vi.fn(async () => null),
}));
vi.mock("./note.ts", () => ({
  createNote: vi.fn(async () => ({ id: "new-note" })),
  deleteNote: vi.fn(async () => false),
  hasNote: vi.fn(async (id: string) => id === "note"),
}));
vi.mock("database", () => ({
  NoteVersionModel: {},
  createNoteVersion: vi.fn(async () => ({
    hash: "abc",
    createdAt: new Date(0),
  })),
}));

const { createApp } = await import("./app.ts");
const { countSpaces } = await import("./space.ts");

const onError = vi.fn();
const app = createApp(onError);
const send = (method: string, path: string, body: unknown) =>
  app.request(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

afterEach(() => {
  expect(onError).not.toHaveBeenCalled();
});

describe("space", () => {
  const input = {
    userId: "honeyflow",
    spaceName: "이름",
    parentContextNodeId: null,
  };

  it("생성하면 201과 urlPath로 응답한다", async () => {
    const response = await send("POST", "/api/v2/space", input);
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ urlPath: "new-space" });
  });

  it("잘못된 입력은 기존과 같은 오류 형식의 400으로 응답한다", async () => {
    const response = await send("POST", "/api/v2/space", {
      ...input,
      spaceName: "",
    });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      statusCode: 400,
      message: "잘못된 요청입니다.",
    });
  });

  it("최대 개수를 넘거나 부모가 없으면 만들지 않는다", async () => {
    vi.mocked(countSpaces).mockResolvedValueOnce(2);
    expect((await send("POST", "/api/v2/space", input)).status).toBe(400);

    const orphan = { ...input, parentContextNodeId: "unknown" };
    expect((await send("POST", "/api/v2/space", orphan)).status).toBe(404);
  });

  it("경로 조회와 존재 여부 조회를 구분한다", async () => {
    const breadcrumb = await app.request("/api/v1/space/breadcrumb/space");
    expect(await breadcrumb.json()).toEqual([{ name: "루트", url: "root" }]);

    const exists = await app.request("/api/v1/space/space");
    expect(await exists.json()).toBe(true);
  });

  it("없는 스페이스를 고치거나 지우면 404로 응답한다", async () => {
    expect((await send("PUT", "/api/v1/space/none", input)).status).toBe(404);
    expect((await send("DELETE", "/api/v1/space/none", {})).status).toBe(404);
  });
});

describe("note version", () => {
  const content = Buffer.from(Y.encodeStateAsUpdate(new Y.Doc())).toString(
    "base64"
  );

  it("저장하면 해시와 날짜로 응답한다", async () => {
    const response = await send("POST", "/api/v1/note/note/versions", {
      content,
    });
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      hash: "abc",
      createdAt: "1970-01-01T00:00:00.000Z",
    });
  });

  it("Yjs 문서가 아니거나 노트가 없으면 거부한다", async () => {
    const invalid = { content: "bm90LXlqcw==" };
    const path = "/api/v1/note/note/versions";
    expect((await send("POST", path, invalid)).status).toBe(400);

    const unknown = "/api/v1/note/unknown/versions";
    expect((await send("POST", unknown, { content })).status).toBe(404);
  });
});
