import type Konva from "konva";
import { type RefObject, useEffect } from "react";

const GRID_SIZE = 24;
const VIEW_EVENTS = "xChange yChange scaleXChange offsetXChange offsetYChange";

/** 스테이지를 옮기거나 확대할 때 배경 점 격자가 함께 움직이게 한다. */
export default function useCanvasGrid(stageRef: RefObject<Konva.Stage | null>) {
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const { style } = stage.container();
    style.backgroundImage =
      "radial-gradient(circle, var(--border) 1px, transparent 1.5px)";

    const syncGrid = () => {
      const scale = stage.scaleX();
      const size = GRID_SIZE * scale;
      const x = stage.x() - stage.offsetX() * scale;
      const y = stage.y() - stage.offsetY() * scale;

      style.backgroundSize = `${size}px ${size}px`;
      style.backgroundPosition = `${x}px ${y}px`;
    };

    syncGrid();
    stage.on(VIEW_EVENTS, syncGrid);
    return () => {
      stage.off(VIEW_EVENTS, syncGrid);
    };
  }, [stageRef]);
}
