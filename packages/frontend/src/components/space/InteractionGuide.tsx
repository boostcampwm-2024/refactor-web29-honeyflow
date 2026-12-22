import { CircleHelpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

const interactions = [
  {
    id: "node-drag",
    title: "새로운 노드 생성",
    description: "노드 드래그",
  },
  {
    id: "node-move",
    title: "노드 이동",
    description: "클릭 + 0.5초 이상 홀드",
  },
  {
    id: "screen-move",
    title: "화면 이동",
    description: "스페이스 빈 공간 클릭 후 드래그",
  },
  {
    id: "screen-zoom",
    title: "화면 줌",
    description: "ctrl + 마우스 휠 또는 트랙패드 제스처",
  },
  {
    id: "node-edit",
    title: "노드 편집",
    description: "노드 위에서 우클릭",
  },
  {
    id: "edge-edit",
    title: "간선 편집",
    description: "간선 위에서 우클릭",
  },
];

export default function InteractionGuide() {
  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="조작 방법">
          <CircleHelpIcon />
        </Button>
      </HoverCardTrigger>
      <HoverCardContent align="end" sideOffset={12}>
        <h2 className="text-sm font-semibold">조작 방법</h2>
        <dl className="mt-3 grid gap-2.5 text-sm">
          {interactions.map(({ id, title, description }) => (
            <div key={id} className="flex justify-between gap-4">
              <dt className="shrink-0 text-muted-foreground">{title}</dt>
              <dd className="text-right">{description}</dd>
            </div>
          ))}
        </dl>
      </HoverCardContent>
    </HoverCard>
  );
}
