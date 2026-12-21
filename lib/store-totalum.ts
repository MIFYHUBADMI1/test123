import { TotalumApiSdk } from 'totalum-api-sdk';
import { Store, StoreError, Row, ListOptions } from './store';

const toRow = (record: unknown): Row => {
  if (!record || typeof record !== 'object') return {};
  const value = record as Record<string, unknown>;
  const id = value.id ?? value._id;
  return { ...value, id: id ? String(id) : undefined };
};

const toRows = (records: unknown): Row[] => (Array.isArray(records) ? records.map(toRow) : []);

export function createTotalumStore(): Store {
  let client: TotalumApiSdk | null = null;
  const sdk = () => {
    if (client) return client;
    const apiKey = process.env.TOTALUM_API_KEY?.trim();
    if (!apiKey) throw new StoreError('TOTALUM_API_KEY is not configured.');
    client = new TotalumApiSdk({ apiKey: { 'api-key': apiKey } });
    return client;
  };

  const unwrap = (response: unknown): unknown => {
    const envelope = response as { data?: unknown; errors?: any };
    if (envelope.errors) {
      const message =
        typeof envelope.errors === 'string'
          ? envelope.errors
          : envelope.errors.errorMessage ?? JSON.stringify(envelope.errors);
      throw new StoreError(`Totalum request failed: ${message}`);
    }
    return envelope.data;
  };

  return {
    driver: 'totalum',
    async list(table, filter, options: ListOptions = {}) {
      const sort = options.sortBy
        ? { [options.sortBy]: options.sortDirection === 'desc' ? -1 : 1 }
        : undefined;
      const entries = Object.entries(filter ?? {}).filter(([, value]) => value !== undefined);
      const query: Record<string, unknown> = {};
      if (entries.length > 0) query._filter = entries.map(([key, value]) => ({ [key]: value }));
      if (sort) query._sort = sort;
      if (options.limit !== undefined) query._limit = options.limit;
      if (options.skip !== undefined) query._skip = options.skip;
      const response = await sdk().crud.query<Row>(table, query as never);
      return toRows(unwrap(response));
    },
    async get(table, id) {
      const response = await sdk().crud.getRecordById(table, id);
      const data = unwrap(response);
      return data ? toRow(data) : null;
    },
    async create(table, data) {
      const response = await sdk().crud.createRecord(table, data);
      return toRow(unwrap(response));
    },
    async update(table, id, data) {
      const response = await sdk().crud.editRecordById(table, id, data);
      return toRow(unwrap(response));
    },
    async remove(table, id) {
      const response = await sdk().crud.deleteRecordById(table, id);
      unwrap(response);
    },
  };
}
