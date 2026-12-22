import * as decoding from "lib0/decoding";
import * as encoding from "lib0/encoding";
import { WebSocket } from "ws";
import * as awarenessProtocol from "y-protocols/awareness";
import * as syncProtocol from "y-protocols/sync";
import * as Y from "yjs";

import type { DocType, Persistence } from "./persistence.ts";

// y-websocket 클라이언트가 쓰는 메시지 종류
const MESSAGE_SYNC = 0;
const MESSAGE_AWARENESS = 1;

const POLICY_VIOLATION = 1008;

type Room = {
  doc: Y.Doc;
  awareness: awarenessProtocol.Awareness;
  /** 연결마다 그 연결이 알린 awareness 클라이언트 ID */
  connections: Map<WebSocket, Set<number>>;
  saving: Promise<void>;
};

type RoomsOptions = {
  persistence: Record<DocType, Persistence>;
  onOpen?: (id: string) => Promise<unknown>;
  onClose?: (id: string) => Promise<unknown>;
  onError: (error: unknown, message: string) => void;
};

function encodeMessage(
  type: number,
  write: (encoder: encoding.Encoder) => void
) {
  const encoder = encoding.createEncoder();
  encoding.writeVarUint(encoder, type);
  write(encoder);
  return encoding.toUint8Array(encoder);
}

function encodeAwareness(
  awareness: awarenessProtocol.Awareness,
  clients: number[]
) {
  return encodeMessage(MESSAGE_AWARENESS, (encoder) => {
    encoding.writeVarUint8Array(
      encoder,
      awarenessProtocol.encodeAwarenessUpdate(awareness, clients)
    );
  });
}

function send(connection: WebSocket, message: Uint8Array) {
  if (connection.readyState === WebSocket.OPEN) connection.send(message);
}

function createRoom(doc: Y.Doc): Room {
  const awareness = new awarenessProtocol.Awareness(doc);
  awareness.setLocalState(null);

  const connections: Room["connections"] = new Map();
  const broadcast = (message: Uint8Array) => {
    for (const connection of connections.keys()) send(connection, message);
  };

  doc.on("update", (update: Uint8Array) => {
    broadcast(
      encodeMessage(MESSAGE_SYNC, (encoder) =>
        syncProtocol.writeUpdate(encoder, update)
      )
    );
  });

  awareness.on(
    "update",
    (
      { added, updated, removed }: Record<string, number[]>,
      origin: WebSocket | null
    ) => {
      const owned = origin && connections.get(origin);
      if (owned) {
        for (const client of added ?? []) owned.add(client);
        for (const client of removed ?? []) owned.delete(client);
      }

      const changed = [added, updated, removed].flatMap((ids) => ids ?? []);
      broadcast(encodeAwareness(awareness, changed));
    }
  );

  return { doc, awareness, connections, saving: Promise.resolve() };
}

function join({ doc, awareness, connections }: Room, connection: WebSocket) {
  connections.set(connection, new Set());

  send(
    connection,
    encodeMessage(MESSAGE_SYNC, (encoder) =>
      syncProtocol.writeSyncStep1(encoder, doc)
    )
  );

  const clients = [...awareness.getStates().keys()];
  if (clients.length > 0) send(connection, encodeAwareness(awareness, clients));
}

function receive(
  { doc, awareness }: Room,
  connection: WebSocket,
  data: Uint8Array
) {
  const decoder = decoding.createDecoder(data);
  const type = decoding.readVarUint(decoder);

  if (type === MESSAGE_SYNC) {
    const encoder = encoding.createEncoder();
    encoding.writeVarUint(encoder, MESSAGE_SYNC);
    syncProtocol.readSyncMessage(decoder, encoder, doc, connection);

    // 타입만 들어 있으면 답할 내용이 없는 메시지다.
    if (encoding.length(encoder) > 1) {
      send(connection, encoding.toUint8Array(encoder));
    }
  }

  if (type === MESSAGE_AWARENESS) {
    awarenessProtocol.applyAwarenessUpdate(
      awareness,
      decoding.readVarUint8Array(decoder),
      connection
    );
  }
}

export function createRooms({
  persistence,
  onOpen,
  onClose,
  onError,
}: RoomsOptions) {
  const rooms = new Map<string, Promise<Room | null>>();

  const openRoom = (type: DocType, id: string) => {
    const key = `${type}:${id}`;
    const opened = rooms.get(key);
    if (opened) return opened;

    const opening = (async () => {
      const doc = new Y.Doc();
      const isFound = await persistence[type].load(id, doc);
      if (!isFound) {
        rooms.delete(key);
        return null;
      }

      await onOpen?.(id);
      return createRoom(doc);
    })();

    opening.catch(() => rooms.delete(key));
    rooms.set(key, opening);
    return opening;
  };

  const saveRoom = (type: DocType, id: string, room: Room) => {
    room.saving = room.saving
      .then(() => persistence[type].save(id, room.doc))
      .catch((error) => onError(error, `${type} 저장 실패: ${id}`));
    return room.saving;
  };

  const leave = async (
    type: DocType,
    id: string,
    room: Room,
    connection: WebSocket
  ) => {
    const clients = room.connections.get(connection);
    if (!clients) return;

    room.connections.delete(connection);
    awarenessProtocol.removeAwarenessStates(room.awareness, [...clients], null);
    if (room.connections.size > 0) return;

    await saveRoom(type, id, room);

    // 저장하는 사이 다시 들어온 사람이 있으면 방을 그대로 쓴다.
    const key = `${type}:${id}`;
    if (room.connections.size > 0 || !rooms.has(key)) return;

    rooms.delete(key);
    room.awareness.destroy();
    room.doc.destroy();
    await onClose?.(id);
  };

  const connect = (connection: WebSocket, type: DocType, id: string) => {
    const opening = openRoom(type, id);
    const fail = (error: unknown) => {
      onError(error, `${type} 연결 오류: ${id}`);
      connection.close();
    };

    opening
      .then((room) => {
        if (!room) {
          connection.close(POLICY_VIOLATION, "존재하지 않는 문서입니다.");
          return;
        }
        join(room, connection);
        if (connection.readyState !== WebSocket.OPEN) {
          return leave(type, id, room, connection);
        }
      })
      .catch(fail);

    // 문서를 불러오는 동안 온 메시지도 잃지 않도록 핸들러를 먼저 붙이고 방을 기다린다.
    connection.on("message", (data: Buffer) => {
      opening
        .then((room) => room && receive(room, connection, new Uint8Array(data)))
        .catch(fail);
    });

    connection.on("close", () => {
      opening
        .then((room) => room && leave(type, id, room, connection))
        .catch((error) => onError(error, `${type} 종료 오류: ${id}`));
    });
  };

  /** 서버를 내리기 전에 열려 있는 문서를 모두 저장한다. */
  const saveAll = () =>
    Promise.all(
      [...rooms].map(async ([key, opening]) => {
        const room = await opening.catch(() => null);
        const [type, id] = key.split(":") as [DocType, string];
        if (room) await saveRoom(type, id, room);
      })
    );

  return { connect, saveAll };
}
