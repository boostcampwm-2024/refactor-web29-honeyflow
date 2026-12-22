import { Milkdown, MilkdownProvider } from "@milkdown/react";
import { useCallback, useEffect, useState } from "react";
import "@milkdown/theme-nord/style.css";
import { ProsemirrorAdapterProvider } from "@prosemirror-adapter/react";

import { WS_URL } from "@/api/constants";
import { getRoomNumber } from "@/api/load-balancer";
import ErrorSection from "@/components/ErrorSection";
import useMilkdownCollab from "@/hooks/useMilkdownCollab";
import useMilkdownEditor from "@/hooks/useMilkdownEditor";
import { noteContentToMarkdown } from "@/lib/noteContent";

import { BlockView } from "./Block";
import "./Editor.css";
import NotePageHeader from "./NotePageHeader";

type EditorProps = {
  noteId: string;
};

function MilkdownEditor({ noteId }: EditorProps) {
  const [roomNumber, setRoomNumber] = useState<string>();

  useEffect(() => {
    const initRoomNumber = async () => {
      const { server } = await getRoomNumber("note", noteId);
      setRoomNumber(server);
    };

    initRoomNumber();
  }, [noteId]);

  const { loading, get } = useMilkdownEditor({
    BlockView,
  });

  const { yDoc, status, isNotFound } = useMilkdownCollab({
    editor: loading ? null : get() || null,
    websocketUrl: roomNumber ? `${WS_URL}/${roomNumber}/note` : null,
    roomName: noteId,
  });

  const toMarkdown = useCallback(
    (content: string) => {
      const editor = get();
      if (!editor) throw new Error("에디터가 준비되지 않았습니다.");
      return editor.action((ctx) => noteContentToMarkdown(ctx, content));
    },
    [get]
  );

  if (isNotFound) {
    return (
      <ErrorSection description="찾을 수 없거나 접근할 수 없는 노트예요." />
    );
  }

  return (
    <>
      <NotePageHeader
        noteId={noteId}
        yDoc={yDoc}
        status={status}
        toMarkdown={toMarkdown}
      />
      <Milkdown />
    </>
  );
}

export default function Editor({ noteId }: EditorProps) {
  return (
    <MilkdownProvider>
      <ProsemirrorAdapterProvider>
        <MilkdownEditor noteId={noteId} />
      </ProsemirrorAdapterProvider>
    </MilkdownProvider>
  );
}
