import { overlay } from "overlay-kit";
import { type ReactNode, useEffect, useState } from "react";
import type { NoteVersionSummary } from "shared/types";

import { getNoteVersions } from "@/api/note";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import useNoteDiff, {
  CURRENT_DOCUMENT,
  EMPTY_DOCUMENT,
} from "@/hooks/useNoteDiff";
import { cn } from "@/lib/utils";

import DiffView, { type DiffLayout } from "./DiffView";
import VersionList, { formatVersionDate, getShortHash } from "./VersionList";

const LAYOUTS: { value: DiffLayout; label: string }[] = [
  { value: "unified", label: "통합" },
  { value: "split", label: "분할" },
];

function getPreviousVersionId(versions: NoteVersionSummary[], id: string) {
  // versions는 최신순이고, 현재 문서는 목록에 없으므로(-1) 바로 앞 버전은 0번이다.
  const index = versions.findIndex((version) => version.hash === id);
  return versions[index + 1]?.hash ?? EMPTY_DOCUMENT;
}

function Message({ children }: { children: ReactNode }) {
  return (
    <p className="flex h-full min-h-40 items-center justify-center p-6 text-sm text-muted-foreground">
      {children}
    </p>
  );
}

type NoteHistoryProps = {
  noteId: string;
  currentContent: string;
  toMarkdown: (content: string) => string;
};

type NoteHistoryContentProps = NoteHistoryProps & {
  versions: NoteVersionSummary[];
};

function NoteHistoryContent({
  versions,
  noteId,
  currentContent,
  toMarkdown,
}: NoteHistoryContentProps) {
  const [layout, setLayout] = useState<DiffLayout>("unified");
  const [{ baseId, targetId }, setRange] = useState({
    baseId: getPreviousVersionId(versions, CURRENT_DOCUMENT),
    targetId: CURRENT_DOCUMENT,
  });

  const diff = useNoteDiff({
    noteId,
    baseId,
    targetId,
    currentContent,
    toMarkdown,
  });

  const lines = diff.status === "ready" ? diff.lines : [];
  const addedCount = lines.filter(({ type }) => type === "added").length;
  const removedCount = lines.filter(({ type }) => type === "removed").length;

  return (
    <div className="flex min-h-0 flex-1 flex-col md:flex-row">
      <nav
        aria-label="버전 목록"
        className="max-h-44 shrink-0 overflow-y-auto border-b p-2 md:max-h-none md:w-64 md:border-b-0 md:border-r"
      >
        <VersionList
          versions={versions}
          selectedId={targetId}
          onSelect={(id) =>
            setRange({
              baseId: getPreviousVersionId(versions, id),
              targetId: id,
            })
          }
        />
      </nav>
      <section className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-2 text-sm">
          <label className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-muted-foreground">비교 기준</span>
            <select
              className="h-8 min-w-0 max-w-64 truncate rounded-md border bg-background px-2 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              value={baseId}
              onChange={(e) => setRange({ baseId: e.target.value, targetId })}
            >
              {versions.map((version) => (
                <option key={version.hash} value={version.hash}>
                  {getShortHash(version)} · {formatVersionDate(version)}
                </option>
              ))}
              <option value={EMPTY_DOCUMENT}>빈 문서</option>
            </select>
          </label>
          {diff.status === "ready" && (
            <span className="font-mono text-xs tabular-nums">
              <span className="text-emerald-700">+{addedCount}</span>{" "}
              <span className="text-rose-700">−{removedCount}</span>
            </span>
          )}
          <fieldset className="ml-auto flex rounded-lg bg-muted p-0.5">
            <legend className="sr-only">보기 방식</legend>
            {LAYOUTS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={layout === value}
                className={cn(
                  "rounded-md px-3 py-1 text-xs font-medium text-muted-foreground transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                  layout === value && "bg-background text-foreground shadow-xs"
                )}
                onClick={() => setLayout(value)}
              >
                {label}
              </button>
            ))}
          </fieldset>
        </div>
        <div className="min-h-0 flex-1 overflow-auto">
          {diff.status === "loading" && <Message>비교하는 중…</Message>}
          {diff.status === "error" && (
            <Message>버전을 불러오지 못했어요. 다시 선택해주세요.</Message>
          )}
          {diff.status === "ready" &&
            (addedCount + removedCount > 0 ? (
              <DiffView
                key={`${baseId}-${targetId}`}
                lines={lines}
                layout={layout}
              />
            ) : (
              <Message>달라진 내용이 없어요.</Message>
            ))}
        </div>
      </section>
    </div>
  );
}

function NoteHistory(props: NoteHistoryProps) {
  const { noteId } = props;
  const [versions, setVersions] = useState<NoteVersionSummary[]>();
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    getNoteVersions(noteId)
      .then(setVersions)
      .catch(() => setHasError(true));
  }, [noteId]);

  if (hasError) return <Message>변경 이력을 불러오지 못했어요.</Message>;
  if (!versions) return <Message>변경 이력을 불러오는 중…</Message>;

  return <NoteHistoryContent versions={versions} {...props} />;
}

export function openNoteHistory(props: NoteHistoryProps) {
  overlay.open(({ isOpen, close, unmount }) => (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent
        className="flex h-[min(52rem,calc(100dvh-2rem))] w-[calc(100vw-2rem)] max-w-6xl flex-col gap-0 overflow-hidden p-0"
        onCloseAutoFocus={unmount}
      >
        <header className="border-b px-5 py-4 pr-12">
          <DialogTitle>변경 이력</DialogTitle>
          <DialogDescription className="mt-1">
            버전을 고르면 바로 앞 버전에서 달라진 내용을 보여줘요.
          </DialogDescription>
        </header>
        <NoteHistory {...props} />
      </DialogContent>
    </Dialog>
  ));
}
