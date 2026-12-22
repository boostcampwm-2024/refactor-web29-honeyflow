import { randomUUID } from "node:crypto";

import { SpaceModel } from "database";
import type { BreadcrumbItem, Node } from "shared/types";

import { deleteNote } from "./note.ts";

export const MAX_SPACES = 9999;

export const hasSpace = async (id: string) =>
  Boolean(await SpaceModel.exists({ id }));

export const countSpaces = (userId: string) =>
  SpaceModel.countDocuments({ userId });

type SpaceInput = {
  userId: string;
  spaceName: string;
  parentContextNodeId?: string | null;
};

export function createSpace({
  userId,
  spaceName,
  parentContextNodeId = null,
}: SpaceInput) {
  const id = randomUUID();
  const headNode: Node = {
    id,
    x: 0,
    y: 0,
    type: "head",
    name: spaceName,
    src: id,
  };

  return SpaceModel.create({
    id,
    parentSpaceId: parentContextNodeId,
    userId,
    name: spaceName,
    edges: JSON.stringify({}),
    nodes: JSON.stringify({ [id]: headNode }),
  });
}

export const updateSpace = (
  id: string,
  { userId, spaceName, parentContextNodeId }: SpaceInput
) =>
  SpaceModel.findOneAndUpdate(
    { id },
    { $set: { userId, name: spaceName, parentSpaceId: parentContextNodeId } },
    { returnDocument: "after" }
  ).lean();

export async function getBreadcrumb(id: string): Promise<BreadcrumbItem[]> {
  const space = await SpaceModel.findOne({ id }).lean();
  if (!space) return [];

  const parents = space.parentSpaceId
    ? await getBreadcrumb(space.parentSpaceId)
    : [];
  return [...parents, { name: space.name, url: space.id }];
}

/** 안에 든 노트와 하위 스페이스까지 지운다. 스페이스가 없었으면 false를 반환한다. */
export async function deleteSpace(id: string): Promise<boolean> {
  const space = await SpaceModel.findOne({ id }).lean();
  if (!space) return false;

  const nodes: Node[] = Object.values(JSON.parse(space.nodes));
  for (const { type, src } of nodes) {
    if (!src) continue;
    if (type === "note") await deleteNote(src);
    if (type === "subspace") await deleteSpace(src);
  }

  const { deletedCount } = await SpaceModel.deleteOne({ id });
  return deletedCount > 0;
}
