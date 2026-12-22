import type { Note, Space } from "database";

const SPACE_ID = "69bd78b6-0755-4370-be44-3ab0adab011a";
const NOTE_ID = "c1ddbb14-689a-49ac-a2fc-a14aebb1c4ed";

export const spaceFixture = {
  id: SPACE_ID,
  parentSpaceId: null,
  userId: "test-user-id",
  name: "test",
  edges: JSON.stringify({
    u7c2xras28c: { from: SPACE_ID, to: "65ol60chol8" },
    an5uhqliqpm: { from: SPACE_ID, to: "ousnj3faubc" },
  }),
  nodes: JSON.stringify({
    [SPACE_ID]: {
      id: SPACE_ID,
      x: 0,
      y: 0,
      type: "head",
      name: "test space",
      src: SPACE_ID,
    },
    "65ol60chol8": {
      id: "65ol60chol8",
      type: "note",
      x: 283.50182393227146,
      y: -132.99774870089817,
      name: "note",
      src: NOTE_ID,
    },
  }),
} satisfies Partial<Space>;

export const noteFixture = {
  id: NOTE_ID,
  userId: "test-user-id",
  name: "test-name",
  content:
    "AoIB+Ia//AoABwDujav1AwAGAQD4hr/8CgAEhPiGv/wKBAPthYyB+Ia//AoFAoT4hr/8CgcG7Iqk7Yq4h+6Nq/UDAAMJcGFyYWdyYXBoBwD4hr/8CgoGAQD4hr/8CgsDgfiGv/wKCgEABIH4hr/8Cg8BgfiGv/wKDgKE+Ia//AoWA+yXhIH4hr/8ChcChPiGv/wKGQPssq2B+Ia//AoaA4T4hr/8Ch0H64KY6rKMIIH4hr/8CiAChPiGv/wKIgTquLQggfiGv/wKJASE+Ia//AooA+usuIH4hr/8CikChPiGv/wKKwPsnpCB+Ia//AosAYT4hr/8Ci0D7Je0gfiGv/wKLgGE+Ia//AovA...",
} satisfies Partial<Note>;
