import { describe, expect, it, vi } from "vitest";
import * as Y from "yjs";

import { captureNoteVersion } from "./noteVersion.ts";

function encode(...paragraphs: string[]) {
  const doc = new Y.Doc();
  const fragment = doc.getXmlFragment("prosemirror");
  for (const text of paragraphs) {
    const element = new Y.XmlElement("paragraph");
    fragment.push([element]);
    element.push([new Y.XmlText(text)]);
  }
  return Buffer.from(Y.encodeStateAsUpdate(doc)).toString("base64");
}

const createStore = (latest: string | null) => ({
  findLatest: async () => (latest ? { content: latest } : null),
  create: vi.fn(),
});

describe("captureNoteVersion", () => {
  it("마지막 버전과 글이 다르면 새 버전을 남긴다", async () => {
    const store = createStore(encode("이전"));
    const next = encode("이후");

    await captureNoteVersion("note", { previous: null, next }, store);

    expect(store.create.mock.calls).toEqual([["note", next]]);
  });

  it("바이너리가 달라도 글이 같으면 남기지 않는다", async () => {
    const latest = encode("같은 글");
    const next = encode("같은 글");
    const store = createStore(latest);

    expect(next).not.toBe(latest);
    await captureNoteVersion("note", { previous: null, next }, store);

    expect(store.create).not.toHaveBeenCalled();
  });

  it("버전이 없던 노트는 세션 이전 내용을 첫 버전으로 남긴다", async () => {
    const store = createStore(null);
    const previous = {
      content: encode("예전 글"),
      updatedAt: new Date("2025-01-01"),
    };
    const next = encode("고친 글");

    await captureNoteVersion("note", { previous, next }, store);

    expect(store.create.mock.calls).toEqual([
      ["note", previous.content, previous.updatedAt],
      ["note", next],
    ]);
  });

  it("새 노트를 열기만 하고 비워 두면 남기지 않는다", async () => {
    const store = createStore(null);

    await captureNoteVersion(
      "note",
      { previous: null, next: encode("") },
      store
    );

    expect(store.create).not.toHaveBeenCalled();
  });
});
