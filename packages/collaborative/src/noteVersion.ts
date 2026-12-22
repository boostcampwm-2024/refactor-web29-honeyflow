import { createNoteVersion, NoteVersionModel } from "database";

import { isBlankNoteContent, isSameNoteContent } from "./noteContent.ts";

type VersionStore = {
  findLatest: (noteId: string) => Promise<{ content: string } | null>;
  create: (noteId: string, content: string, createdAt?: Date) => unknown;
};

const mongoStore: VersionStore = {
  findLatest: (noteId) =>
    NoteVersionModel.findOne({ noteId }).sort({ createdAt: -1 }).lean(),
  create: createNoteVersion,
};

type SessionContent = {
  previous: { content?: string | null; updatedAt?: Date } | null;
  next: string;
};

/** 편집 세션이 끝났을 때 글이 달라졌으면 새 버전을 남긴다. */
export async function captureNoteVersion(
  noteId: string,
  { previous, next }: SessionContent,
  store = mongoStore
) {
  const latest = await store.findLatest(noteId);
  let baseline = latest?.content;

  // 버전 기능 이전에 작성된 노트는 세션 이전 내용을 첫 버전으로 남긴다.
  if (!baseline && previous?.content && !isBlankNoteContent(previous.content)) {
    baseline = previous.content;
    await store.create(noteId, baseline, previous.updatedAt);
  }

  const isUnchanged = baseline
    ? isSameNoteContent(baseline, next)
    : isBlankNoteContent(next);

  if (!isUnchanged) await store.create(noteId, next);
}
