import { describe, expect, it } from "vitest";

import { createApp } from "./app.ts";

const createTestApp = (connected: string | null) =>
  createApp({
    findConnectedServer: async () => connected,
    findIdleServer: async () => "idle",
  });

describe("GET /lb/:type/:id", () => {
  it("문서가 이미 열려 있으면 그 서버로 보낸다", async () => {
    const response = await createTestApp("room2").request("/lb/note/abc");
    expect(await response.json()).toEqual({
      server: "room2",
      type: "note",
      urlId: "abc",
    });
  });

  it("열려 있지 않으면 한가한 서버로 보낸다", async () => {
    const response = await createTestApp(null).request("/lb/space/abc");
    expect(await response.json()).toMatchObject({ server: "idle" });
  });

  it("모르는 타입은 거부한다", async () => {
    const response = await createTestApp(null).request("/lb/image/abc");
    expect(response.status).toBe(400);
  });
});
