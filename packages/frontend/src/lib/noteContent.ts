import { schemaCtx, serializerCtx } from "@milkdown/kit/core";
import type { Ctx } from "@milkdown/kit/ctx";
import { yXmlFragmentToProseMirrorRootNode } from "y-prosemirror";
import * as Y from "yjs";

// @milkdown/plugin-collab이 문서를 저장하는 fragment 이름
const FRAGMENT_NAME = "prosemirror";

export function encodeNoteContent(doc: Y.Doc) {
  const bytes = Y.encodeStateAsUpdate(doc);
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
}

// 변환 중 스키마에 맞지 않는 노드는 Y.Doc에서 지워지므로, 편집 중인 문서 대신 사본을 쓴다.
export function noteContentToMarkdown(ctx: Ctx, content: string) {
  const doc = new Y.Doc();
  Y.applyUpdate(
    doc,
    Uint8Array.from(atob(content), (char) => char.charCodeAt(0))
  );

  const node = yXmlFragmentToProseMirrorRootNode(
    doc.getXmlFragment(FRAGMENT_NAME),
    ctx.get(schemaCtx)
  );
  const markdown = ctx.get(serializerCtx)(node);

  doc.destroy();
  return markdown;
}
