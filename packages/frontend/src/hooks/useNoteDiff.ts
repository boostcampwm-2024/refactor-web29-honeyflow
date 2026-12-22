import { useEffect, useState } from "react";

import { getNoteVersion } from "@/api/note";
import { type DiffLine, diffLines } from "@/lib/lineDiff";

export const CURRENT_DOCUMENT = "current";
export const EMPTY_DOCUMENT = "empty";

type UseNoteDiffProps = {
  noteId: string;
  baseId: string;
  targetId: string;
  currentContent: string;
  toMarkdown: (content: string) => string;
};

type NoteDiff =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; lines: DiffLine[] };

export default function useNoteDiff({
  noteId,
  baseId,
  targetId,
  currentContent,
  toMarkdown,
}: UseNoteDiffProps) {
  const [diff, setDiff] = useState<NoteDiff>({ status: "loading" });

  useEffect(() => {
    let isStale = false;

    const loadMarkdown = async (id: string) => {
      if (id === EMPTY_DOCUMENT) return "";
      if (id === CURRENT_DOCUMENT) return toMarkdown(currentContent);
      return toMarkdown((await getNoteVersion(noteId, id)).content);
    };

    setDiff({ status: "loading" });

    Promise.all([loadMarkdown(baseId), loadMarkdown(targetId)])
      .then(([base, target]) => {
        if (!isStale) {
          setDiff({ status: "ready", lines: diffLines(base, target) });
        }
      })
      .catch(() => {
        if (!isStale) setDiff({ status: "error" });
      });

    return () => {
      isStale = true;
    };
  }, [noteId, baseId, targetId, currentContent, toMarkdown]);

  return diff;
}
