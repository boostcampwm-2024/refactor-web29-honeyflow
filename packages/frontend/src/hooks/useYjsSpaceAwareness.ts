import type { SpaceAwarenessState } from "shared/types";
import type { WebsocketProvider } from "y-websocket";

import useYjsAwarenessStates from "./yjs/useYjsAwareness";

type Awareness = WebsocketProvider["awareness"];

export default function useYjsSpaceAwarenessStates(awareness?: Awareness) {
  return useYjsAwarenessStates<SpaceAwarenessState>(awareness);
}
