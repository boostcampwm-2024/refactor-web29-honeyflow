export type Node = {
  id: string;
  name: string;
  x: number;
  y: number;
  type: "head" | "note" | "url" | "image" | "subspace";
  src?: string;
};

export type Edge = {
  from: Node;
  to: Node;
};

export type EdgeWithId = {
  from: string;
  to: string;
};

export type SpaceData = {
  id: string;
  parentContextId?: string;
  edges: Record<string, Edge>; // <edgeId, {}>
  nodes: Record<Node["id"], Node>;
};

export type SpaceAwarenessState = {
  color: string;
  pointer?: { x: number; y: number };
};

export type BreadcrumbItem = {
  name: string;
  url: string;
};
export type BreadCrumb = {
  urlPaths: [];
};

export type NoteVersionSummary = {
  /** 노트 ID, 생성 시각, 내용으로 만든 SHA-1 해시 */
  hash: string;
  createdAt: string;
};

export type NoteVersion = NoteVersionSummary & {
  /** base64로 인코딩한 Yjs 문서 상태 */
  content: string;
};
