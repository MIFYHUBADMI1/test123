import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Store, Row, ListOptions } from './store';

const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'dev-db.json');

type Database = Record<string, Row[]>;

let queue: Promise<unknown> = Promise.resolve();

const load = async (): Promise<Database> => {
  try {
    const raw = await readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw) as Database;
  } catch {
    return {};
  }
};

const save = async (db: Database) => {
  await mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DATA_FILE}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(db, null, 2), 'utf8');
  await rename(tmp, DATA_FILE);
};

const serialized = <T,>(work: () => Promise<T>): Promise<T> => {
  const run = queue.then(work, work);
  queue = run.catch(() => undefined);
  return run;
};

const matches = (row: Row, filter?: Row) =>
  !filter ||
  Object.entries(filter).every(([key, value]) => {
    if (value === undefined) return true;
    return row[key] === value;
  });

/**
 * Development-only store used when TOTALUM_API_KEY is absent. It keeps the app
 * runnable locally; production data always goes through the Totalum SDK.
 */
export function createLocalStore(): Store {
  return {
    driver: 'local',
    async list(table, filter, options: ListOptions = {}) {
      const db = await load();
      let rows = (db[table] ?? []).filter((row) => matches(row, filter));
      if (options.sortBy) {
        const key = options.sortBy;
        const dir = options.sortDirection === 'desc' ? -1 : 1;
        rows = [...rows].sort((a, b) => (a[key] > b[key] ? dir : a[key] < b[key] ? -dir : 0));
      }
      if (options.skip) rows = rows.slice(options.skip);
      if (options.limit !== undefined) rows = rows.slice(0, options.limit);
      return rows.map((row) => ({ ...row }));
    },
    async get(table, id) {
      const db = await load();
      const row = (db[table] ?? []).find((item) => item.id === id);
      return row ? { ...row } : null;
    },
    async create(table, data) {
      return serialized(async () => {
        const db = await load();
        const now = new Date().toISOString();
        const row: Row = {
          id: randomUUID(),
          createdAt: now,
          ...data,
        };
        db[table] = [...(db[table] ?? []), row];
        await save(db);
        return { ...row };
      });
    },
    async update(table, id, data) {
      return serialized(async () => {
        const db = await load();
        const rows = db[table] ?? [];
        const index = rows.findIndex((item) => item.id === id);
        if (index === -1) throw new Error(`Record ${id} not found in ${table}`);
        const updated = { ...rows[index], ...data, id, updatedAt: new Date().toISOString() };
        rows[index] = updated;
        db[table] = rows;
        await save(db);
        return { ...updated };
      });
    },
    async remove(table, id) {
      await serialized(async () => {
        const db = await load();
        db[table] = (db[table] ?? []).filter((item) => item.id !== id);
        await save(db);
      });
    },
  };
}
