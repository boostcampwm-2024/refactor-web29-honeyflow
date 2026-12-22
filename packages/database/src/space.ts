import { type InferSchemaType, model, Schema } from "mongoose";

const spaceSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    parentSpaceId: { type: String, default: null, index: true },
    userId: { type: String, required: true },
    name: { type: String, required: true },
    /** JSON 문자열 */
    edges: { type: String, required: true },
    /** JSON 문자열 */
    nodes: { type: String, required: true },
  },
  // NestJS 시절 모델 이름(SpaceDocument)에서 만들어진 컬렉션을 이어서 쓴다.
  { collection: "spacedocuments", timestamps: true, versionKey: false }
);

export type Space = InferSchemaType<typeof spaceSchema>;

export const SpaceModel = model("Space", spaceSchema);
