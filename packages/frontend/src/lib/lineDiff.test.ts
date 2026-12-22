import { describe, expect, it } from "vitest";

import { type DiffLine, diffLines, groupLines, toSplitRows } from "./lineDiff";

const SIGN = { context: " ", added: "+", removed: "-" };

function print(lines: DiffLine[]) {
  return lines.map(
    ({ type, segments }) =>
      SIGN[type] +
      segments
        .map(({ text, isChanged }) => (isChanged ? `[${text}]` : text))
        .join("")
  );
}

describe("diffLines", () => {
  it("고친 줄에서 바뀐 어절만 표시한다", () => {
    const lines = diffLines(
      "# 제목\n\n꿀벌은 꽃을 찾는다\n",
      "# 제목\n\n꿀벌은 집을 찾는다\n"
    );

    expect(print(lines)).toEqual([
      " # 제목",
      " ",
      "-꿀벌은 [꽃을] 찾는다",
      "+꿀벌은 [집을] 찾는다",
    ]);
  });

  it("전혀 다른 줄로 바뀌면 어절을 비교하지 않는다", () => {
    expect(print(diffLines("사과 하나", "wholly different"))).toEqual([
      "-사과 하나",
      "+wholly different",
    ]);
  });

  it("양쪽 줄 번호를 따로 센다", () => {
    const numbers = diffLines("a\nb\nc", "a\nx\ny\nc").map(
      ({ oldNumber, newNumber }) => [oldNumber, newNumber]
    );

    expect(numbers).toEqual([
      [1, 1],
      [2, undefined],
      [undefined, 2],
      [undefined, 3],
      [3, 4],
    ]);
  });

  it("빈 문서와 비교하면 모든 줄이 추가된다", () => {
    expect(print(diffLines("", "a\nb"))).toEqual(["+a", "+b"]);
    expect(diffLines("", "")).toEqual([]);
  });
});

describe("groupLines", () => {
  it("변경 앞뒤 3줄만 남기고 접는다", () => {
    const old = Array.from({ length: 20 }, (_, i) => `line ${i}`);
    const next = old.map((line, i) => (i === 10 ? "changed" : line));
    const blocks = groupLines(diffLines(old.join("\n"), next.join("\n")));

    expect(
      blocks.map(({ isCollapsed, lines }) => [isCollapsed, lines.length])
    ).toEqual([
      [true, 7],
      [false, 8],
      [true, 6],
    ]);
  });
});

describe("toSplitRows", () => {
  it("삭제와 추가를 같은 행에 놓고 남는 쪽은 비운다", () => {
    const rows = toSplitRows(diffLines("a\nb\nc", "a\nx\ny\nc"));

    expect(
      rows.map(({ left, right }) => [left?.oldNumber, right?.newNumber])
    ).toEqual([
      [1, 1],
      [2, 2],
      [undefined, 3],
      [3, 4],
    ]);
  });
});
