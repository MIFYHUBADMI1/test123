import { createLocalStore } from './store-local';
import { createTotalumStore } from './store-totalum';

export type Row = Record<string, any>;

export interface ListOptions {
  limit?: number;
  skip?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface Store {
  driver: 'totalum' | 'local';
  list(table: string, filter?: Row, options?: ListOptions): Promise<Row[]>;
  get(table: string, id: string): Promise<Row | null>;
  create(table: string, data: Row): Promise<Row>;
  update(table: string, id: string, data: Row): Promise<Row>;
  remove(table: string, id: string): Promise<void>;
}

export const storeDriver = (): 'totalum' | 'local' =>
  process.env.TOTALUM_API_KEY?.trim() ? 'totalum' : 'local';

let cached: Store | null = null;
let cachedDriver: 'totalum' | 'local' | null = null;

export function getStore(): Store {
  const driver = storeDriver();
  if (!cached || cachedDriver !== driver) {
    cached = driver === 'totalum' ? createTotalumStore() : createLocalStore();
    cachedDriver = driver;
  }
  return cached;
}

export class StoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StoreError';
  }
}
