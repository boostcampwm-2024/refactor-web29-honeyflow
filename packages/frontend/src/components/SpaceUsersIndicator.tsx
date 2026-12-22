import type { WebsocketProvider } from "y-websocket";

import useYjsSpaceAwarenessStates from "@/hooks/useYjsSpaceAwareness";
import { useYjsStore } from "@/store/yjs";

function SpaceUserAvatar({ color }: { color: string }) {
  return (
    <div className="shrink">
      <div
        className="size-5 rounded-full ring-2 ring-background"
        style={{ backgroundColor: color }}
      ></div>
    </div>
  );
}

export default function SpaceUsersIndicator() {
  const { yProvider } = useYjsStore();
  const awareness = (yProvider as WebsocketProvider | undefined)?.awareness;
  const { states: userStates } = useYjsSpaceAwarenessStates(awareness);

  return (
    <div className="flex items-center" title={`${userStates.size}명 접속 중`}>
      {userStates.size > 4 && (
        <span className="mr-2 text-xs text-muted-foreground">
          +{userStates.size - 4}
        </span>
      )}
      <div className="flex flex-row -space-x-1.5">
        {[...userStates].slice(0, 4).map(([userId, { color }]) => (
          <SpaceUserAvatar key={userId} color={color} />
        ))}
      </div>
    </div>
  );
}
