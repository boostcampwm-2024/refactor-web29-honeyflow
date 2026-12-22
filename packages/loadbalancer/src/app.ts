import { Hono } from "hono";

export type ServerRegistry = {
  findConnectedServer: (id: string) => Promise<string | null>;
  findIdleServer: () => Promise<string | null>;
};

export function createApp({
  findConnectedServer,
  findIdleServer,
}: ServerRegistry) {
  return new Hono()
    .get("/health", (c) => c.text("healthy"))
    .get("/lb/:type/:id", async (c) => {
      const { type, id } = c.req.param();

      if (type !== "space" && type !== "note") {
        return c.json(
          { statusCode: 400, message: "타입이 note 혹은 space가 아닙니다." },
          400
        );
      }

      // 같은 문서를 연 사람들은 같은 서버에 모여야 편집 내용이 공유된다.
      const server =
        (await findConnectedServer(id)) ?? (await findIdleServer());
      return c.json({ server, type, urlId: id });
    });
}
