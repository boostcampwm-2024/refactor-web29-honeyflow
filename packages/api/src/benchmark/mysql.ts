import { createPool, type Pool } from "mysql2/promise";

import { env } from "../env.ts";

const TABLES = [
  `CREATE TABLE IF NOT EXISTS spaces (
    id varchar(36) NOT NULL PRIMARY KEY,
    parentSpaceId varchar(255) NULL,
    userId varchar(255) NOT NULL,
    name varchar(255) NOT NULL,
    edges text NOT NULL,
    nodes text NOT NULL,
    createdAt timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updatedAt timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    INDEX (parentSpaceId)
  )`,
  `CREATE TABLE IF NOT EXISTS notes (
    id varchar(36) NOT NULL PRIMARY KEY,
    userId varchar(255) NOT NULL,
    name varchar(255) NOT NULL,
    content text NULL,
    createdAt timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updatedAt timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
  )`,
];

let connecting: Promise<Pool> | undefined;

async function connect() {
  const pool = createPool({
    host: env.MYSQL_HOST,
    port: env.MYSQL_PORT,
    user: env.MYSQL_USER,
    password: env.MYSQL_PASSWORD,
    database: env.MYSQL_DATABASE,
  });
  for (const table of TABLES) await pool.query(table);
  return pool;
}

/** MySQL은 벤치마크에서만 쓰므로 처음 필요할 때 연결한다. */
export function getMysql() {
  connecting ??= connect().catch((error) => {
    connecting = undefined;
    throw error;
  });
  return connecting;
}
