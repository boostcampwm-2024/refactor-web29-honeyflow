import type { Editor } from "@milkdown/kit/core";
import type { Ctx } from "@milkdown/kit/ctx";
import { type CollabService, collabServiceCtx } from "@milkdown/plugin-collab";
import { useEffect, useState } from "react";
import { WebsocketProvider } from "y-websocket";
import * as Y from "yjs";

type useMilkdownCollabProps = {
  editor: Editor | null;
  websocketUrl: string | null;
  roomName: string;
};

export type CollabStatus = "connecting" | "connected" | "disconnected";

const POLICY_VIOLATION = 1008;

const template = `# `;

export default function useMilkdownCollab({
  editor,
  websocketUrl,
  roomName,
}: useMilkdownCollabProps) {
  const [yDoc, setYDoc] = useState<Y.Doc>();
  const [status, setStatus] = useState<CollabStatus>("connecting");
  const [isNotFound, setIsNotFound] = useState(false);

  useEffect(() => {
    if (!editor) return undefined;
    if (!websocketUrl) return undefined;

    const doc = new Y.Doc();

    const wsProvider = new WebsocketProvider(websocketUrl, roomName, doc, {
      connect: true,
    });

    let collabService: CollabService;

    wsProvider.on("status", (event: { status: CollabStatus }) => {
      setStatus(event.status);
    });

    wsProvider.on("connection-close", (event: CloseEvent | null) => {
      if (event?.code === POLICY_VIOLATION) {
        wsProvider.shouldConnect = false;
        setIsNotFound(true);
      }
    });

    wsProvider.once("sync", (isSynced: boolean) => {
      if (isSynced) {
        collabService.applyTemplate(template);
        setYDoc(doc);
      }
    });

    // NOTE - flushSync가 lifecycle 내에서 발생하는 것을 방지하기 위해 setTimeout으로 묶어서 micro task로 취급되게 함
    setTimeout(() => {
      editor.action((ctx: Ctx) => {
        collabService = ctx.get(collabServiceCtx);
        collabService.bindDoc(doc).setAwareness(wsProvider.awareness).connect();
      });
    });

    return () => {
      collabService?.disconnect();
      wsProvider.destroy();
      setYDoc(undefined);
      setStatus("connecting");
      setIsNotFound(false);
    };
  }, [editor, websocketUrl, roomName]);

  return { yDoc, status, isNotFound };
}
