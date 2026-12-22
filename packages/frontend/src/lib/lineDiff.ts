import { diffArrays } from "diff";

export type DiffSegment = { text: string; isChanged: boolean };

export type DiffLine = {
  type: "context" | "added" | "removed";
  oldNumber?: number;
  newNumber?: number;
  segments: DiffSegment[];
};

export type DiffBlock = { isCollapsed: boolean; lines: DiffLine[] };

export type SplitRow = { left?: DiffLine; right?: DiffLine };

const CONTEXT_LINES = 3;

// 이보다 덜 겹치는 두 줄은 서로 고친 관계가 아니라 별개의 줄로 본다.
const MIN_SIMILARITY = 0.3;

function splitLines(text: string) {
  const trimmed = text.replace(/\n+$/, "");
  return trimmed === "" ? [] : trimmed.split("\n");
}

function toPlainSegments(text: string): DiffSegment[] {
  return [{ text, isChanged: false }];
}

function diffWords(oldLine: string, newLine: string) {
  const changes = diffArrays(
    oldLine.split(/(\s+)/).filter(Boolean),
    newLine.split(/(\s+)/).filter(Boolean)
  );

  const removed: DiffSegment[] = [];
  const added: DiffSegment[] = [];
  let commonLength = 0;

  changes.forEach((change) => {
    const text = change.value.join("");
    const isChanged = change.added || change.removed;

    if (!isChanged) commonLength += text.trim().length;
    if (!change.added) removed.push({ text, isChanged });
    if (!change.removed) added.push({ text, isChanged });
  });

  const similarity = commonLength / Math.max(oldLine.length, newLine.length, 1);

  if (similarity < MIN_SIMILARITY) {
    return {
      removed: toPlainSegments(oldLine),
      added: toPlainSegments(newLine),
    };
  }

  return { removed, added };
}

export function diffLines(oldText: string, newText: string): DiffLine[] {
  const changes = diffArrays(splitLines(oldText), splitLines(newText));
  const lines: DiffLine[] = [];
  let oldNumber = 1;
  let newNumber = 1;

  for (let i = 0; i < changes.length; i += 1) {
    const change = changes[i];

    if (!change.added && !change.removed) {
      change.value.forEach((text) => {
        lines.push({
          type: "context",
          oldNumber: oldNumber++,
          newNumber: newNumber++,
          segments: toPlainSegments(text),
        });
      });
      continue;
    }

    const next = changes[i + 1];
    const isReplacement = change.removed && next?.added;
    const removed = change.removed ? change.value : [];
    const added = isReplacement ? next.value : change.added ? change.value : [];
    if (isReplacement) i += 1;

    const pairs = removed
      .slice(0, added.length)
      .map((text, index) => diffWords(text, added[index]));

    removed.forEach((text, index) => {
      lines.push({
        type: "removed",
        oldNumber: oldNumber++,
        segments: pairs[index]?.removed ?? toPlainSegments(text),
      });
    });
    added.forEach((text, index) => {
      lines.push({
        type: "added",
        newNumber: newNumber++,
        segments: pairs[index]?.added ?? toPlainSegments(text),
      });
    });
  }

  return lines;
}

/** 변경된 줄에서 멀리 떨어진 줄들을 접힌 블록으로 묶는다. */
export function groupLines(lines: DiffLine[]): DiffBlock[] {
  const isVisible = new Array<boolean>(lines.length).fill(false);

  lines.forEach((line, index) => {
    if (line.type === "context") return;
    const end = Math.min(lines.length - 1, index + CONTEXT_LINES);
    for (let i = Math.max(0, index - CONTEXT_LINES); i <= end; i += 1) {
      isVisible[i] = true;
    }
  });

  return lines.reduce<DiffBlock[]>((blocks, line, index) => {
    const isCollapsed = !isVisible[index];
    const last = blocks.at(-1);

    if (last?.isCollapsed === isCollapsed) last.lines.push(line);
    else blocks.push({ isCollapsed, lines: [line] });

    return blocks;
  }, []);
}

/** 삭제된 줄과 추가된 줄을 좌우로 나란히 놓는다. */
export function toSplitRows(lines: DiffLine[]): SplitRow[] {
  const rows: SplitRow[] = [];
  let removed: DiffLine[] = [];
  let added: DiffLine[] = [];

  const flush = () => {
    const length = Math.max(removed.length, added.length);
    for (let i = 0; i < length; i += 1) {
      rows.push({ left: removed[i], right: added[i] });
    }
    removed = [];
    added = [];
  };

  lines.forEach((line) => {
    if (line.type === "removed") removed.push(line);
    else if (line.type === "added") added.push(line);
    else {
      flush();
      rows.push({ left: line, right: line });
    }
  });
  flush();

  return rows;
}
