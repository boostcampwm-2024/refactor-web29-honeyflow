import { type InferSchemaType, model, Schema } from "mongoose";

const noteSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true },
    name: { type: String, required: true },
    /** base64로 인코딩한 Yjs 문서 상태 */
    content: { type: String, default: null },
  },
  // NestJS 시절 모델 이름(NoteDocument)에서 만들어진 컬렉션을 이어서 쓴다.
  { collection: "notedocuments", timestamps: true, versionKey: false }
);

export type Note = InferSchemaType<typeof noteSchema>;

export const NoteModel = model("Note", noteSchema);
