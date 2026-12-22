import {
  Folder,
  Image,
  Link,
  type LucideIcon,
  NotebookPen,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { Node } from "shared/types";

import { circle, hexagon } from "@/assets/shapes";
import { prompt } from "@/lib/prompt-dialog";

export type PaletteButtonType = Exclude<Node["type"], "head"> | "close";
type Position = { top: number; left: number };

type PaletteButtonProps = {
  variant: PaletteButtonType;
  position: Position;
  onClick: () => void;
};

const buttonConfig: Record<
  PaletteButtonType,
  { icon: LucideIcon; color: string; label: string }
> = {
  note: { icon: NotebookPen, color: "fill-amber-200", label: "노트" },
  image: { icon: Image, color: "fill-amber-300", label: "이미지" },
  url: { icon: Link, color: "fill-amber-200", label: "링크" },
  close: { icon: X, color: "fill-white", label: "닫기" },
  subspace: { icon: Folder, color: "fill-amber-300", label: "하위 스페이스" },
};

const CONTAINER_SIZE = 160;
const BUTTON_SIZE = 60;
const RADIUS = 55;
const MAX_ITEMS = 6;
const CENTER_OFFSET = (CONTAINER_SIZE - BUTTON_SIZE) / 2;

function PaletteButton({ variant, position, onClick }: PaletteButtonProps) {
  const { icon: Icon, color, label } = buttonConfig[variant];
  const [transform, setTransform] = useState("translate(0, 0)");

  useEffect(() => {
    let animationFrameId: number;

    const updatePosition = () => {
      animationFrameId = requestAnimationFrame(() => {
        setTransform(
          `translate(${position.left - CENTER_OFFSET}px, ${position.top - CENTER_OFFSET}px)`
        );
      });
    };

    updatePosition();

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [position.left, position.top]);

  return (
    <div
      className="absolute transition-transform duration-300 ease-in-out"
      style={{
        top: CENTER_OFFSET,
        left: CENTER_OFFSET,
        transform,
        zIndex: variant === "close" ? 10 : "auto",
      }}
      onClick={onClick}
    >
      <button
        type="button"
        aria-label={label}
        title={label}
        className="relative rounded-full text-stone-800 drop-shadow-md transition-transform hover:scale-110 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        style={{
          width: BUTTON_SIZE,
          height: BUTTON_SIZE,
        }}
      >
        <svg viewBox="0 0 100 100">
          <path d={circle} className={color}>
            <animate
              attributeName="d"
              from={circle}
              to={hexagon}
              dur="0.6s"
              fill="freeze"
            />
          </path>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <Icon className="size-5" />
        </div>
      </button>
    </div>
  );
}

type PaletteMenuProps = {
  /** 팔레트 메뉴에 표시 옵션 (최대 6개) */
  items: PaletteButtonType[];
  onSelect: (type: PaletteButtonType, name?: string) => void;
};

function getPositionByIndex(index: number): Position {
  const centerPoint = CONTAINER_SIZE / 2;
  const angle = index * (360 / MAX_ITEMS) * (Math.PI / 180);
  const offset = centerPoint - BUTTON_SIZE / 2;

  return {
    top: offset + RADIUS * Math.sin(angle),
    left: offset + RADIUS * Math.cos(angle),
  };
}

export default function PaletteMenu({ items, onSelect }: PaletteMenuProps) {
  if (import.meta.env.MODE === "development" && items.length > MAX_ITEMS) {
    throw new Error(
      `팔레트 메뉴는 ${MAX_ITEMS}개의 옵션만 표시할 수 있습니다.`
    );
  }

  const centerOffset = CONTAINER_SIZE / 2 - BUTTON_SIZE / 2;
  const handleButtonClick = async (type: PaletteButtonType) => {
    if (type === "note" || type === "subspace") {
      const message = {
        note: "새로운 노트",
        subspace: "새로운 서브스페이스",
      };

      const { name } = await prompt(message[type], null, {
        label: "제목",
        name: "name",
        placeholder: "제목을 입력하세요",
      }).catch(() => ({ name: undefined }));

      if (name) onSelect(type, name);

      return;
    }

    onSelect(type);
  };

  return (
    <div
      className="relative"
      style={{
        width: CONTAINER_SIZE,
        height: CONTAINER_SIZE,
      }}
    >
      <PaletteButton
        variant="close"
        position={{
          top: centerOffset,
          left: centerOffset,
        }}
        onClick={() => handleButtonClick("close")}
      />
      {items.slice(0, MAX_ITEMS).map((variant, index) => (
        <PaletteButton
          key={`${variant}-${index}`}
          variant={variant}
          position={getPositionByIndex(index)}
          onClick={() => handleButtonClick(variant)}
        />
      ))}
    </div>
  );
}
