import { NoteModel, SpaceModel } from "database";
import * as Y from "yjs";

import { captureNoteVersion } from "./noteVersion.ts";

export type DocType = "space" | "note";

export type Persistence = {
  /** 문서가 없으면 false를 반환한다. */
  load: (id: string, doc: Y.Doc) => Promise<boolean>;
  save: (id: string, doc: Y.Doc) => Promise<void>;
};

const note: Persistence = {
  load: async (id, doc) => {
    const saved = await NoteModel.findOne({ id }).lean();
    if (!saved) return false;

    if (saved.content) {
      Y.applyUpdate(doc, Buffer.from(saved.content, "base64"));
    }
    return true;
  },
  save: async (id, doc) => {
    const next = Buffer.from(Y.encodeStateAsUpdate(doc)).toString("base64");

    // 덮어쓰기 전 내용을 돌려받아 버전의 비교 대상으로 쓴다.
    const previous = await NoteModel.findOneAndUpdate(
      { id },
      { $set: { content: next } },
      { returnDocument: "before" }
    ).lean();

    // 편집하는 사이 삭제된 노트에는 버전을 남기지 않는다.
    if (previous) await captureNoteVersion(id, { previous, next });
  },
};

const space: Persistence = {
  load: async (id, doc) => {
    const saved = await SpaceModel.findOne({ id }).lean();
    if (!saved) return false;

    const context = doc.getMap("context");
    doc.transact(() => {
      for (const key of ["edges", "nodes"] as const) {
        context.set(key, new Y.Map(Object.entries(JSON.parse(saved[key]))));
      }
    });
    return true;
  },
  save: async (id, doc) => {
    const { edges = {}, nodes = {} } = doc.getMap("context").toJSON();
    await SpaceModel.updateOne(
      { id },
      { $set: { edges: JSON.stringify(edges), nodes: JSON.stringify(nodes) } }
    );
  },
};

export const persistence: Record<DocType, Persistence> = { note, space };
