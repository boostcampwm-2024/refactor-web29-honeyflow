import { createHash } from "node:crypto";

import { model, Schema } from "mongoose";

const noteVersionSchema = new Schema(
  {
    hash: { type: String, required: true, unique: true },
    noteId: { type: String, required: true },
    /** base64로 인코딩한 Yjs 문서 상태 */
    content: { type: String, required: true },
    createdAt: { type: Date, required: true },
  },
  { collection: "note_versions", versionKey: false }
);

noteVersionSchema.index({ noteId: 1, createdAt: -1 });

export const NoteVersionModel = model("NoteVersion", noteVersionSchema);

export function createNoteVersion(
  noteId: string,
  content: string,
  createdAt = new Date()
) {
  const hash = createHash("sha1")
    .update(`${noteId}\n${createdAt.toISOString()}\n${content}`)
    .digest("hex");

  return NoteVersionModel.create({ hash, noteId, content, createdAt });
}
