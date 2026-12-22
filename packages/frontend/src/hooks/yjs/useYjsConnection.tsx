import { useEffect, useState } from "react";

import { WebsocketProvider } from "y-websocket";
import * as Y from "yjs";

import { WS_URL } from "@/api/constants";
import { getRoomNumber } from "@/api/load-balancer";
import { generateUserColor } from "@/lib/utils";

export default function useYjsConnection(docName: string) {
  const [status, setStatus] = useState<
    "connecting" | "connected" | "disconnected"
  >("disconnected");
  const [error, setError] = useState<Error>();
  const [yDoc, setYDoc] = useState<Y.Doc>();
  const [yProvider, setYProvider] = useState<Y.AbstractConnector>();

  useEffect(() => {
    let isActive = true;
    let provider: WebsocketProvider | undefined;

    setStatus("connecting");

    const connect = async () => {
      const { server } = await getRoomNumber("space", docName);
      if (!isActive) return;

      const doc = new Y.Doc();
      const connection = new WebsocketProvider(
        `${WS_URL}/${server}/space`,
        docName,
        doc
      );
      provider = connection;

      setYDoc(doc);
      setYProvider(connection);

      connection.on("status", (event) => {
        if (event.status === "connected") {
          connection.awareness.setLocalStateField("color", generateUserColor());
        }
        setStatus(event.status);
      });

      connection.once("connection-close", (event) => {
        if (event?.code === 1008) {
          connection.shouldConnect = false;
          setError(new Error("찾을 수 없거나 접근할 수 없는 스페이스예요."));
        }
      });
    };

    connect().catch(() => {
      if (isActive) setError(new Error("스페이스에 연결하지 못했어요."));
    });

    return () => {
      isActive = false;
      provider?.destroy();
      setYDoc(undefined);
      setYProvider(undefined);
      setError(undefined);
      setStatus("disconnected");
    };
  }, [docName]);

  return { status, error, yProvider, yDoc, setYProvider, setYDoc };
}
