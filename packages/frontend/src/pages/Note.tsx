import { useParams } from "react-router";

import Editor from "@/components/note/Editor";

export default function NotePage() {
  const { noteId } = useParams<Record<"noteId", string>>();

  if (!noteId) {
    throw new Error("noteId가 없습니다.");
  }

  return <Editor key={noteId} noteId={noteId} />;
}
