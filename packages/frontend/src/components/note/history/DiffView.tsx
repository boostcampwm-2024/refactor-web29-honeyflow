import { UnfoldVerticalIcon } from "lucide-react";
import { useMemo, useState } from "react";

import {
  type DiffBlock,
  type DiffLine,
  groupLines,
  toSplitRows,
} from "@/lib/lineDiff";
import { cn } from "@/lib/utils";

export type DiffLayout = "unified" | "split";

const LINE_STYLE = {
  context: { sign: " ", row: "", gutter: "", mark: "" },
  added: {
    sign: "+",
    row: "bg-emerald-50",
    gutter: "bg-emerald-100/70 text-emerald-800",
    mark: "bg-emerald-200/80",
  },
  removed: {
    sign: "-",
    row: "bg-rose-50",
    gutter: "bg-rose-100/70 text-rose-800",
    mark: "bg-rose-200/80",
  },
};

const GUTTER_CLASS =
  "w-10 select-none px-2 text-right align-top text-xs leading-6 tabular-nums text-muted-foreground";

function LineContent({ line }: { line: DiffLine }) {
  const { sign, mark, row } = LINE_STYLE[line.type];

  return (
    <td className={cn("px-3 align-top", row)}>
      <div className="flex gap-2">
        <span
          aria-hidden
          className="w-2 shrink-0 select-none text-muted-foreground"
        >
          {sign}
        </span>
        <span className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">
          {line.type !== "context" && (
            <span className="sr-only">
              {line.type === "added" ? "추가: " : "삭제: "}
            </span>
          )}
          {line.segments.map(({ text, isChanged }, index) =>
            isChanged ? (
              <mark key={index} className={cn("rounded-xs text-inherit", mark)}>
                {text}
              </mark>
            ) : (
              text
            )
          )}
        </span>
      </div>
    </td>
  );
}

function UnifiedRows({ lines }: { lines: DiffLine[] }) {
  return lines.map((line) => {
    const { gutter } = LINE_STYLE[line.type];
    return (
      <tr key={`${line.oldNumber}-${line.newNumber}`}>
        <td className={cn(GUTTER_CLASS, gutter)}>{line.oldNumber}</td>
        <td className={cn(GUTTER_CLASS, gutter)}>{line.newNumber}</td>
        <LineContent line={line} />
      </tr>
    );
  });
}

function SplitCells({ line, number }: { line?: DiffLine; number?: number }) {
  if (!line) return <td colSpan={2} className="bg-muted/60" />;

  return (
    <>
      <td className={cn(GUTTER_CLASS, LINE_STYLE[line.type].gutter)}>
        {number}
      </td>
      <LineContent line={line} />
    </>
  );
}

function SplitRows({ lines }: { lines: DiffLine[] }) {
  return toSplitRows(lines).map(({ left, right }) => (
    <tr key={`${left?.oldNumber}-${right?.newNumber}`}>
      <SplitCells line={left} number={left?.oldNumber} />
      <SplitCells line={right} number={right?.newNumber} />
    </tr>
  ));
}

type DiffBlockRowsProps = { block: DiffBlock; layout: DiffLayout };

function DiffBlockRows({ block, layout }: DiffBlockRowsProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (block.isCollapsed && !isExpanded) {
    return (
      <tr>
        <td colSpan={layout === "split" ? 4 : 3} className="p-0">
          <button
            type="button"
            className="flex w-full items-center gap-2 bg-muted px-3 py-1.5 font-sans text-xs text-muted-foreground transition-colors hover:bg-primary/15 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            onClick={() => setIsExpanded(true)}
          >
            <UnfoldVerticalIcon className="size-3.5" />
            변경 없는 {block.lines.length}줄 펼치기
          </button>
        </td>
      </tr>
    );
  }

  return layout === "split" ? (
    <SplitRows lines={block.lines} />
  ) : (
    <UnifiedRows lines={block.lines} />
  );
}

type DiffViewProps = { lines: DiffLine[]; layout: DiffLayout };

export default function DiffView({ lines, layout }: DiffViewProps) {
  const blocks = useMemo(() => groupLines(lines), [lines]);

  return (
    <table className="w-full table-fixed border-collapse font-mono text-[13px] leading-6">
      <colgroup>
        <col className="w-10" />
        <col className={layout === "split" ? undefined : "w-10"} />
        {layout === "split" && <col className="w-10" />}
        <col />
      </colgroup>
      <tbody>
        {blocks.map((block) => (
          <DiffBlockRows
            key={`${block.lines[0].oldNumber}-${block.lines[0].newNumber}`}
            block={block}
            layout={layout}
          />
        ))}
      </tbody>
    </table>
  );
}
