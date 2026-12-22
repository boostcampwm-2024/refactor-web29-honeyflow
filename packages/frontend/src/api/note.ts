import type { NoteVersion, NoteVersionSummary } from "shared/types";

import { API_V1_URL } from "./constants";
import http from "./http";

type CreateNoteRequestBody = {
  userId: string;
  noteName: string;
  spaceId: string;
};

type CreateNoteResponseBody = {
  urlPath: string;
};

export async function createNote(body: CreateNoteRequestBody) {
  const response = await http.post<CreateNoteResponseBody>(
    `${API_V1_URL}/note`,
    { body: JSON.stringify(body) }
  );
  return response.data;
}

export async function getNoteVersions(noteId: string) {
  const response = await http.get<NoteVersionSummary[]>(
    `${API_V1_URL}/note/${noteId}/versions`
  );
  return response.data;
}

export async function getNoteVersion(noteId: string, hash: string) {
  const response = await http.get<NoteVersion>(
    `${API_V1_URL}/note/${noteId}/versions/${hash}`
  );
  return response.data;
}

export async function createNoteVersion(noteId: string, content: string) {
  const response = await http.post<NoteVersionSummary>(
    `${API_V1_URL}/note/${noteId}/versions`,
    { body: JSON.stringify({ content }) }
  );
  return response.data;
}
