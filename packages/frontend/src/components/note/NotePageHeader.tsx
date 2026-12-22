import {
  ArrowLeftIcon,
  BookmarkPlusIcon,
  CheckIcon,
  CircleAlertIcon,
  HistoryIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import type * as Y from "yjs";

import { createNoteVersion } from "@/api/note";
import { Button } from "@/components/ui/button";
import type { CollabStatus } from "@/hooks/useMilkdownCollab";
import { encodeNoteContent } from "@/lib/noteContent";
import { cn } from "@/lib/utils";

import { openNoteHistory } from "./history/NoteHistoryDialog";

const STATUS: Record<CollabStatus, { label: string; color: string }> = {
  connected: { label: "실시간 연결됨", color: "bg-emerald-500" },
  connecting: { label: "연결하는 중", color: "bg-amber-400" },
  disconnected: { label: "연결 끊김", color: "bg-rose-500" },
};

const SAVE_BUTTON = {
  idle: { icon: BookmarkPlusIcon, label: "버전 저장" },
  saving: { icon: BookmarkPlusIcon, label: "저장 중" },
  saved: { icon: CheckIcon, label: "저장됨" },
  failed: { icon: CircleAlertIcon, label: "저장 실패" },
};

const FEEDBACK_DURATION = 2000;

type SaveVersionButtonProps = { noteId: string; yDoc?: Y.Doc };

function SaveVersionButton({ noteId, yDoc }: SaveVersionButtonProps) {
  const [state, setState] = useState<keyof typeof SAVE_BUTTON>("idle");
  const { icon: Icon, label } = SAVE_BUTTON[state];

  useEffect(() => {
    if (state !== "saved" && state !== "failed") return undefined;
    const timer = window.setTimeout(() => setState("idle"), FEEDBACK_DURATION);
    return () => window.clearTimeout(timer);
  }, [state]);

  const handleClick = async () => {
    if (!yDoc) return;

    setState("saving");
    try {
      await createNoteVersion(noteId, encodeNoteContent(yDoc));
      setState("saved");
    } catch {
      setState("failed");
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={label}
      disabled={!yDoc || state === "saving"}
      onClick={handleClick}
    >
      <Icon />
      <span aria-live="polite" className="hidden sm:inline">
        {label}
      </span>
    </Button>
  );
}

type NotePageHeaderProps = {
  noteId: string;
  yDoc?: Y.Doc;
  status: CollabStatus;
  toMarkdown: (content: string) => string;
};

export default function NotePageHeader({
  noteId,
  yDoc,
  status,
  toMarkdown,
}: NotePageHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();

  // 주소로 바로 들어온 첫 화면이면 돌아갈 곳이 없으므로 홈으로 보낸다.
  const handleBack = () => {
    if (location.key === "default") navigate("/");
    else navigate(-1);
  };

  const { label, color } = STATUS[status];

  return (
    <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur-lg">
      <div className="flex h-14 items-center gap-1 px-3 sm:px-4">
        <Button
          variant="ghost"
          size="icon"
          aria-label="뒤로 가기"
          onClick={handleBack}
        >
          <ArrowLeftIcon />
        </Button>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className={cn("size-2 rounded-full", color)} />
          {label}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <SaveVersionButton noteId={noteId} yDoc={yDoc} />
          <Button
            variant="outline"
            size="sm"
            aria-label="변경 이력"
            disabled={!yDoc}
            onClick={() => {
              if (!yDoc) return;
              openNoteHistory({
                noteId,
                currentContent: encodeNoteContent(yDoc),
                toMarkdown,
              });
            }}
          >
            <HistoryIcon />
            <span className="hidden sm:inline">변경 이력</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
