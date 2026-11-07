/**
 * A fake REST API available to the live examples under `/api` (the fetch function of the playground
 * window is patched, nothing leaves the browser).
 *
 * Collections (`GET /api/users`, `/api/products`, `/api/countries`) understand the query parameters sent by
 * the Oneki.js collections (filter, search, sortBy, offset, limit) and answer `{ data, total }`.
 */
import {
  defaultComparator,
  defaultQueryEngine,
  deserializeFilterOrCriteria,
  formatFilter,
  parseQuery,
} from 'onekijs-framework';

type Row = Record<string, unknown> & { id: number | string };

const firstnames = ['Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Lucas', 'Mia', 'Leo', 'Zoe', 'Hugo', 'Lina', 'Adam'];
const lastnames = ['Martin', 'Dubois', 'Smith', 'Janssens', 'Garcia', 'Peeters', 'Rossi', 'Muller', 'Silva', 'Brown'];
const roles = ['admin', 'developer', 'designer', 'manager', 'support'];

const users: Row[] = Array.from({ length: 250 }, (_, i) => {
  const firstname = firstnames[(i * 7) % firstnames.length];
  const lastname = lastnames[(i * 3) % lastnames.length];
  return {
    id: i + 1,
    firstname,
    lastname,
    email: `${firstname}.${lastname}${i + 1}@example.com`.toLowerCase(),
    role: roles[i % roles.length],
    age: 20 + ((i * 13) % 45),
    active: i % 4 !== 0,
    createdAt: new Date(Date.UTC(2024, i % 12, (i % 28) + 1)).toISOString(),
  };
});

const products: Row[] = [
  { id: 1, name: 'Phone XL', price: 799, description: 'A large phone with one of the best screens' },
  { id: 2, name: 'Phone Mini', price: 699, description: 'A great phone with one of the best cameras' },
  { id: 3, name: 'Phone Standard', price: 299, description: '' },
  { id: 4, name: 'Tablet Pro', price: 1099, description: 'A tablet for professionals' },
  { id: 5, name: 'Laptop Air', price: 1299, description: 'A thin and light laptop' },
  { id: 6, name: 'Smartwatch', price: 249, description: 'Track your activity' },
];

const countries: Row[] = [
  'Argentina', 'Australia', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Chile', 'China', 'Denmark', 'Egypt',
  'Finland', 'France', 'Germany', 'Greece', 'India', 'Ireland', 'Italy', 'Japan', 'Luxembourg', 'Mexico',
  'Morocco', 'Netherlands', 'Norway', 'Poland', 'Portugal', 'Spain', 'Sweden', 'Switzerland', 'United Kingdom',
  'United States',
].map((name, i) => ({ id: i + 1, name }));

const collections: Record<string, Row[]> = { users, products, countries };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Full-text search: a row matches when one of its values contains the searched text
const searcher = (row: Row, search: unknown): boolean => {
  const text = String(search ?? '').toLowerCase();
  return Object.values(row).some((value) => String(value).toLowerCase().includes(text));
};

const queryCollection = (rows: Row[], params: URLSearchParams) => {
  // The collections send the filter in the text format (`role eq "admin"`), parseQuery expects the format of the
  // browser URL (base64 JSON): the filter is parsed apart
  const filter = params.get('filter');
  const others = new URLSearchParams(params);
  others.delete('filter');
  const query = parseQuery(others);
  if (filter) query.filter = formatFilter(deserializeFilterOrCriteria(filter));
  const items = rows.map((data) => ({ id: data.id, uid: String(data.id), data, loadingStatus: 'loaded' as const }));
  const result = defaultQueryEngine(items, query, defaultComparator, {}, searcher).map((item) => item.data);
  const offset = query.offset ?? 0;
  const data = query.limit ? result.slice(offset, offset + query.limit) : result.slice(offset);
  return { data, total: result.length };
};

const handle = async (url: URL, init?: RequestInit): Promise<Response> => {
  await delay(300);
  const [, , name, id] = url.pathname.split('/'); // /api/<name>/<id>
  const rows = collections[name];
  if (!rows) return json({ message: `Unknown resource ${url.pathname}` }, 404);
  const method = (init?.method ?? 'GET').toUpperCase();
  if (id === undefined) {
    if (method === 'GET') return json(queryCollection(rows, url.searchParams));
    if (method === 'POST') {
      const row = { ...JSON.parse(String(init?.body ?? '{}')), id: rows.length + 1 };
      rows.push(row);
      return json(row, 201);
    }
  } else {
    const index = rows.findIndex((row) => String(row.id) === id);
    if (index === -1) return json({ message: `${name} ${id} not found` }, 404);
    if (method === 'GET') return json(rows[index]);
    if (method === 'PUT' || method === 'PATCH') {
      rows[index] = { ...rows[index], ...JSON.parse(String(init?.body ?? '{}')), id: rows[index].id };
      return json(rows[index]);
    }
    if (method === 'DELETE') {
      rows.splice(index, 1);
      return new Response(null, { status: 204 });
    }
  }
  return json({ message: `Method ${method} not allowed` }, 405);
};

export const installMockApi = (): void => {
  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input), window.location.href);
    if (url.origin === window.location.origin && url.pathname.startsWith('/api/')) {
      return handle(url, init ?? (input instanceof Request ? { method: input.method } : undefined));
    }
    return nativeFetch(input, init);
  };
};
