import { NoteVersionModel } from "database";
import type { NoteVersion, NoteVersionSummary } from "shared/types";
import * as Y from "yjs";

type VersionRecord = { hash: string; createdAt: Date };

export const toSummary = ({
  hash,
  createdAt,
}: VersionRecord): NoteVersionSummary => ({
  hash,
  createdAt: createdAt.toISOString(),
});

export async function getNoteVersions(noteId: string) {
  const versions = await NoteVersionModel.find({ noteId })
    .select("-content")
    .sort({ createdAt: -1 })
    .lean();
  return versions.map(toSummary);
}

export async function getNoteVersion(
  noteId: string,
  hash: string
): Promise<NoteVersion | null> {
  const version = await NoteVersionModel.findOne({ noteId, hash }).lean();
  return version && { ...toSummary(version), content: version.content };
}

export function isYjsState(content: string) {
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, Buffer.from(content, "base64"));
    return true;
  } catch {
    return false;
  } finally {
    doc.destroy();
  }
}
