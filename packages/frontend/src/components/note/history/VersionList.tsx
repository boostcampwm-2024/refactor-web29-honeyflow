import type { NoteVersionSummary } from "shared/types";

import { CURRENT_DOCUMENT } from "@/hooks/useNoteDiff";
import { cn } from "@/lib/utils";

const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function getShortHash({ hash }: NoteVersionSummary) {
  return hash.slice(0, 7);
}

export function formatVersionDate({ createdAt }: NoteVersionSummary) {
  return dateFormatter.format(new Date(createdAt));
}

type VersionItemProps = {
  label: string;
  description: string;
  isSelected: boolean;
  isHash?: boolean;
  onSelect: () => void;
};

function VersionItem({
  label,
  description,
  isSelected,
  isHash = false,
  onSelect,
}: VersionItemProps) {
  return (
    <li>
      <button
        type="button"
        aria-current={isSelected}
        className={cn(
          "flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
          isSelected ? "bg-primary/20" : "hover:bg-accent"
        )}
        onClick={onSelect}
      >
        <span
          className={cn(
            "mt-1.5 size-2 shrink-0 rounded-full",
            isHash ? "bg-border" : "bg-primary"
          )}
        />
        <span className="min-w-0">
          <span
            className={cn(
              "block truncate text-sm font-medium",
              isHash && "font-mono"
            )}
          >
            {label}
          </span>
          <span className="block text-xs tabular-nums text-muted-foreground">
            {description}
          </span>
        </span>
      </button>
    </li>
  );
}

type VersionListProps = {
  versions: NoteVersionSummary[];
  selectedId: string;
  onSelect: (id: string) => void;
};

export default function VersionList({
  versions,
  selectedId,
  onSelect,
}: VersionListProps) {
  return (
    <ul className="flex flex-col gap-0.5">
      <VersionItem
        label="현재 문서"
        description="마지막 버전 이후의 변경"
        isSelected={selectedId === CURRENT_DOCUMENT}
        onSelect={() => onSelect(CURRENT_DOCUMENT)}
      />
      {versions.map((version) => (
        <VersionItem
          key={version.hash}
          label={getShortHash(version)}
          description={formatVersionDate(version)}
          isSelected={selectedId === version.hash}
          isHash
          onSelect={() => onSelect(version.hash)}
        />
      ))}
    </ul>
  );
}
