/**
 * A fake REST API available to the live examples under `/api` (the fetch function of the playground
 * window is patched, nothing leaves the browser).
 *
 * Collections (`GET /api/users`, `/api/products`, `/api/countries`) understand the query parameters sent by
 * the Oneki.js collections (filter, search, sortBy, offset, limit) and answer `{ data, total }`.
 *
 * Two routes answer the `Chat` component, which sends `{ content, conversationId? }` with a POST:
 * - `/api/chat` streams the answer as server-sent events (the default format of the chat);
 * - `/api/chat-json` answers the whole message at once (`content`, `steps`, `usage`).
 */
import { defaultComparator, defaultQueryEngine, parseQuery } from 'onekijs-framework';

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
  // parseQuery reads the query parameters sent by the collections, as a server would
  const query = parseQuery(params);
  const items = rows.map((data) => ({ id: data.id, uid: String(data.id), data, loadingStatus: 'loaded' as const }));
  const result = defaultQueryEngine(items, query, defaultComparator, {}, searcher).map((item) => item.data);
  const offset = query.offset ?? 0;
  const data = query.limit ? result.slice(offset, offset + query.limit) : result.slice(offset);
  return { data, total: result.length };
};

// Waits `ms`, or less when the request is aborted (the user clicks Stop)
const wait = (ms: number, signal?: AbortSignal | null): Promise<void> =>
  new Promise((resolve) => {
    if (signal?.aborted) return resolve();
    const done = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal?.addEventListener('abort', done);
  });

const readChatBody = (init?: RequestInit): { content: string; conversationId: string } => {
  let body: { content?: unknown; conversationId?: unknown } = {};
  try {
    body = JSON.parse(String(init?.body ?? '{}'));
  } catch {
    // an invalid body is treated as an empty message
  }
  const content = String(body.content ?? '')
    .replace(/\s+/g, ' ')
    .replace(/`/g, "'")
    .trim();
  return {
    content: content.length > 60 ? `${content.slice(0, 57)}...` : content,
    conversationId: typeof body.conversationId === 'string' ? body.conversationId : 'c_demo',
  };
};

// The answer of the assistant, in Markdown: a list and a table
const chatAnswer = (content: string): string =>
  [
    `You asked: \`${content}\`. Here is what the documentation says about sending a message.`,
    '',
    'The `Chat` component reaches a backend in three ways:',
    '',
    '- `url`: an endpoint of the **default REST format**',
    '- `adapter`: your own transport, such as `sseAdapter` or `openAIAdapter`',
    '- `controller`: a conversation created with `useChatController`',
    '',
    '| Event | Effect |',
    '| ----- | ------ |',
    '| `reasoning` | Appends to the reasoning of the model |',
    '| `tool-start` | Starts a step for a tool |',
    '| `delta` | Appends to the answer |',
    '| `done` | Ends the answer |',
  ].join('\n');

// Cuts a text into chunks of a few words, like the tokens of a model
const chunksOf = (text: string, words = 3): string[] => {
  const parts = text.split(/(?<=\s)/);
  const chunks: string[] = [];
  for (let i = 0; i < parts.length; i += words) chunks.push(parts.slice(i, i + words).join(''));
  return chunks;
};

const sseEvent = (name: string, data: unknown) => `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`;

// POST /api/chat: the answer as a stream of server-sent events (`text/event-stream`)
const chatStream = (init?: RequestInit): Response => {
  const { content, conversationId } = readChatBody(init);
  const signal = init?.signal;
  const encoder = new TextEncoder();
  let cancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const aborted = () => cancelled || signal?.aborted === true;
      // Stops quietly when the reader is gone or the request is aborted
      const send = async (ms: number, name: string, data: unknown) => {
        await wait(ms, signal);
        if (aborted()) return false;
        controller.enqueue(encoder.encode(sseEvent(name, data)));
        return true;
      };
      const events: [number, string, unknown][] = [
        [400, 'start', { conversationId, messageId: 'm_1' }],
        [300, 'reasoning', { content: 'The user asks about sending a message. ' }],
        [300, 'reasoning', { content: 'I search the documentation first.' }],
        [500, 'tool-start', { toolCallId: 'call_1', tool: 'search_docs', subject: content || 'chat' }],
        [900, 'tool-result', { toolCallId: 'call_1', status: 'ok', summary: '3 pages found', durationMs: 900 }],
        ...chunksOf(chatAnswer(content)).map((chunk): [number, string, unknown] => [60, 'delta', { content: chunk }]),
        [100, 'done', { usage: { inputTokens: 1240, outputTokens: 118 } }],
      ];
      for (const [ms, name, data] of events) {
        if (!(await send(ms, name, data))) break;
      }
      try {
        controller.close();
      } catch {
        // the stream is already cancelled
      }
    },
    cancel() {
      cancelled = true;
    },
  });
  return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
};

// POST /api/chat-json: the whole answer at once, with the steps that produced it
const chatJson = async (init?: RequestInit): Promise<Response> => {
  const { content, conversationId } = readChatBody(init);
  await wait(1500, init?.signal);
  return json({
    conversationId,
    content: chatAnswer(content),
    steps: [
      { tool: 'search_docs', subject: content || 'chat', status: 'ok', summary: '3 pages found', durationMs: 900 },
    ],
    usage: { inputTokens: 1240, outputTokens: 118 },
  });
};

const handle = async (url: URL, init?: RequestInit): Promise<Response> => {
  const [, , name, id] = url.pathname.split('/'); // /api/<name>/<id>
  if (name === 'chat' || name === 'chat-json') {
    if ((init?.method ?? 'GET').toUpperCase() !== 'POST') return json({ message: 'Method not allowed' }, 405);
    return name === 'chat' ? chatStream(init) : chatJson(init);
  }
  await delay(300);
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
      if (!init && input instanceof Request) {
        // a Request carries its own body
        return input
          .clone()
          .text()
          .then((body) => handle(url, { method: input.method, signal: input.signal, body: body || undefined }));
      }
      return handle(url, init);
    }
    return nativeFetch(input, init);
  };
};
