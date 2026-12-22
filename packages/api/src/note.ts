import { randomUUID } from "node:crypto";

import { NoteModel, NoteVersionModel } from "database";

export const createNote = (userId: string, name: string) =>
  NoteModel.create({ id: randomUUID(), userId, name });

export const hasNote = async (id: string) =>
  Boolean(await NoteModel.exists({ id }));

/** 노트와 그 버전을 함께 지운다. 노트가 없었으면 false를 반환한다. */
export async function deleteNote(id: string) {
  const { deletedCount } = await NoteModel.deleteOne({ id });
  await NoteVersionModel.deleteMany({ noteId: id });
  return deletedCount > 0;
}
