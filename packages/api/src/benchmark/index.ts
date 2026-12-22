import { NoteModel, SpaceModel } from "database";

import { noteFixture, spaceFixture } from "./fixtures.ts";
import { getMysql } from "./mysql.ts";

const ITERATIONS = 1000;

async function measure(task: (index: number) => Promise<unknown>) {
  const startedAt = performance.now();
  for (let index = 0; index < ITERATIONS; index += 1) await task(index);
  return performance.now() - startedAt;
}

type Tasks = Record<"mysql" | "mongo", (index: number) => Promise<unknown>>;

async function compare({ mysql, mongo }: Tasks) {
  const mysqlDuration = await measure(mysql);
  const mongoDuration = await measure(mongo);

  return {
    mysqlDuration,
    mongoDuration,
    difference: Math.abs(mysqlDuration - mongoDuration),
  };
}

const targets = {
  space: {
    table: "spaces",
    fixture: spaceFixture,
    find: (id: string) => SpaceModel.findOne({ id }).exec(),
    create: (id: string) => SpaceModel.create({ ...spaceFixture, id }),
  },
  note: {
    table: "notes",
    fixture: noteFixture,
    find: (id: string) => NoteModel.findOne({ id }).exec(),
    create: (id: string) => NoteModel.create({ ...noteFixture, id }),
  },
};

export type BenchmarkTarget = keyof typeof targets;

export async function benchmarkRead(name: BenchmarkTarget) {
  const { table, fixture, find } = targets[name];
  const mysql = await getMysql();

  return compare({
    mysql: () =>
      mysql.query("SELECT * FROM ?? WHERE id = ? LIMIT 1", [table, fixture.id]),
    mongo: () => find(fixture.id),
  });
}

export async function benchmarkWrite(name: BenchmarkTarget) {
  const { table, fixture, create } = targets[name];
  const mysql = await getMysql();
  const getId = (index: number) => `test-${name}-${index}`;

  return compare({
    mysql: (index) =>
      mysql.query("REPLACE INTO ?? SET ?", [
        table,
        { ...fixture, id: getId(index) },
      ]),
    mongo: (index) => create(getId(index)),
  });
}
