import type { AddressInfo } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";

import { afterEach, describe, expect, it, vi } from "vitest";
import { WebSocketServer } from "ws";
import { WebsocketProvider } from "y-websocket";
import * as Y from "yjs";

import type { Persistence } from "./persistence.ts";
import { createRooms } from "./rooms.ts";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

function setup(loadDelay = 20) {
  const saved = new Map([["memo", "저장된 글"]]);
  const store: Persistence = {
    load: async (id, doc) => {
      await sleep(loadDelay);
      const text = saved.get(id);
      if (text === undefined) return false;
      doc.getText().insert(0, text);
      return true;
    },
    save: vi.fn(async (id, doc) => {
      saved.set(id, doc.getText().toString());
    }),
  };

  const onError = vi.fn();
  const { connect } = createRooms({
    persistence: { note: store, space: store },
    onError,
  });
  const server = new WebSocketServer({ port: 0 });
  server.on("connection", (connection, request) => {
    connect(connection, "note", request.url?.slice(1) ?? "");
  });
  cleanups.push(() => server.close());

  const open = (id: string) => {
    const doc = new Y.Doc();
    const { port } = server.address() as AddressInfo;
    const provider = new WebsocketProvider(`ws://localhost:${port}`, id, doc, {
      disableBc: true,
    });
    cleanups.push(() => provider.destroy());
    return { text: doc.getText(), provider };
  };

  return { open, saved, store, onError };
}

const waitForSync = ({ provider }: { provider: WebsocketProvider }) =>
  vi.waitFor(() => expect(provider.synced).toBe(true));

describe("createRooms", () => {
  it("동기화가 끝났을 때 저장된 내용이 이미 들어 있다", async () => {
    const { open } = setup();
    const client = open("memo");
    const contentAtSync = new Promise((resolve) => {
      client.provider.once("sync", () => resolve(client.text.toString()));
    });

    expect(await contentAtSync).toBe("저장된 글");
  });

  it("나중에 들어온 사람도 같은 내용을 보고 편집을 주고받는다", async () => {
    const { open } = setup();
    const first = open("memo");
    await waitForSync(first);
    const second = open("memo");
    await waitForSync(second);

    expect(second.text.toString()).toBe("저장된 글");

    second.text.insert(0, "새 ");
    await vi.waitFor(() => expect(first.text.toString()).toBe("새 저장된 글"));
  });

  it("마지막 사람이 나가면 한 번 저장한다", async () => {
    const { open, saved, store, onError } = setup();
    const first = open("memo");
    const second = open("memo");
    await Promise.all([waitForSync(first), waitForSync(second)]);

    first.text.insert(0, "고친 ");
    first.provider.destroy();
    await vi.waitFor(() =>
      expect(second.text.toString()).toBe("고친 저장된 글")
    );
    expect(store.save).not.toHaveBeenCalled();

    second.provider.destroy();
    await vi.waitFor(() => expect(saved.get("memo")).toBe("고친 저장된 글"));
    expect(store.save).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
  });

  it("없는 문서는 정책 위반 코드로 끊는다", async () => {
    const { open } = setup();
    const { provider } = open("unknown");
    const code = await new Promise((resolve) => {
      provider.on("connection-close", (event) => resolve(event?.code));
    });

    expect(code).toBe(1008);
  });
});
