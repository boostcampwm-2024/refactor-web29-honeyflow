import * as Y from "yjs";

// @milkdown/plugin-collab이 문서를 저장하는 fragment 이름
const FRAGMENT_NAME = "prosemirror";

function toXml(content: string) {
  const doc = new Y.Doc();
  Y.applyUpdate(doc, new Uint8Array(Buffer.from(content, "base64")));
  const xml = doc.getXmlFragment(FRAGMENT_NAME).toString();
  doc.destroy();
  return xml;
}

// 같은 글이라도 Yjs 바이너리는 편집 이력에 따라 달라지므로 문서 구조로 비교한다.
export function isSameNoteContent(a: string, b: string) {
  return a === b || toXml(a) === toXml(b);
}

export function isBlankNoteContent(content: string) {
  return toXml(content).replace(/<\/?(heading|paragraph)[^>]*>/g, "") === "";
}
