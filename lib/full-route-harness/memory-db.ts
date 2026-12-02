/**
 * In-memory stand-in for the Prisma client used by /api/chat/turn.
 * Test infrastructure only. Any method that would talk to a database throws.
 */

type Row = Record<string, unknown> & { id: string; createdAt: Date };

type TableName =
  | "conversation"
  | "message"
  | "reflectionRun"
  | "thread"
  | "insight"
  | "user"
  | "marketingConversionEvent";

const tables: Record<TableName, Row[]> = {
  conversation: [],
  message: [],
  reflectionRun: [],
  thread: [],
  insight: [],
  user: [],
  marketingConversionEvent: [],
};

let seq = 0;
export const trace: string[] = [];
export const fetchHosts: string[] = [];
let candidateQueue: Array<string | null> = [];

export function resetMemoryDb(): void {
  for (const name of Object.keys(tables) as TableName[]) tables[name] = [];
  trace.length = 0;
  fetchHosts.length = 0;
  candidateQueue = [];
  seq = 0;
}

export function queueCandidate(text: string | null): void {
  candidateQueue.push(text);
}

export function seedConversation(args: {
  id: string;
  userId: string;
  messages?: Array<{ role: "user" | "assistant"; message: string }>;
}): void {
  tables.conversation.push({
    id: args.id,
    userId: args.userId,
    createdAt: new Date(),
    conversationSummary: null,
  });
  for (const message of args.messages ?? []) {
    tables.message.push({
      id: nextId("seed"),
      createdAt: new Date(),
      conversationId: args.id,
      userId: args.userId,
      role: message.role,
      message: message.message,
    });
  }
}

function nextId(prefix: string): string {
  seq += 1;
  return `${prefix}_${seq}`;
}

function matches(row: Row, where: Record<string, unknown> | undefined): boolean {
  if (!where) return true;
  if (Array.isArray(where.AND)) {
    return (where.AND as Record<string, unknown>[]).every((part) => matches(row, part));
  }
  if (Array.isArray(where.OR)) {
    return (where.OR as Record<string, unknown>[]).some((part) => matches(row, part));
  }
  if (where.NOT && typeof where.NOT === "object") {
    return !matches(row, where.NOT as Record<string, unknown>);
  }
  for (const [key, expected] of Object.entries(where)) {
    if (key === "AND" || key === "OR" || key === "NOT") continue;
    if (expected && typeof expected === "object" && !(expected instanceof Date)) {
      const op = expected as Record<string, unknown>;
      if ("not" in op) {
        if (row[key] === op.not) return false;
        continue;
      }
      if ("in" in op && Array.isArray(op.in)) {
        if (!op.in.includes(row[key])) return false;
        continue;
      }
      throw new Error(
        `full-route harness refused an unmocked Prisma filter on ${key}: ${JSON.stringify(expected)}`
      );
    }
    if (row[key] !== expected) return false;
  }
  return true;
}

function orderRows(rows: Row[], orderBy: Record<string, "asc" | "desc"> | undefined): Row[] {
  if (!orderBy) return rows;
  const [key, dir] = Object.entries(orderBy)[0] ?? [];
  if (!key) return rows;
  return [...rows].sort((a, b) => {
    const av = a[key];
    const bv = b[key];
    const cmp = av instanceof Date && bv instanceof Date ? av.getTime() - bv.getTime() : String(av).localeCompare(String(bv));
    return dir === "desc" ? -cmp : cmp;
  });
}

function tableApi(name: TableName) {
  const rows = () => tables[name];
  return {
    async create(args: { data: Record<string, unknown> }) {
      const row = {
        ...args.data,
        id: typeof args.data.id === "string" ? args.data.id : nextId(name),
        createdAt: args.data.createdAt instanceof Date ? args.data.createdAt : new Date(),
      } as Row;
      tables[name].push(row);
      if (name === "message") {
        trace.push(`db:message.create:${String(row.role)}:${String(row.message).slice(0, 48)}`);
      }
      return row;
    },
    async createMany(args: { data: Record<string, unknown>[] }) {
      for (const data of args.data) await this.create({ data });
      return { count: args.data.length };
    },
    async findFirst(args?: { where?: Record<string, unknown>; orderBy?: Record<string, "asc" | "desc">; include?: { messages?: { orderBy?: Record<string, "asc" | "desc"> } } }) {
      const found = orderRows(rows().filter((row) => matches(row, args?.where)), args?.orderBy)[0] ?? null;
      if (!found) return null;
      if (name === "conversation" && args?.include?.messages) {
        const messages = orderRows(
          tables.message.filter((row) => row.conversationId === found.id),
          args.include.messages.orderBy
        );
        return { ...found, messages };
      }
      return found;
    },
    async findUnique(args: { where: Record<string, unknown> }) {
      return rows().find((row) => matches(row, args.where)) ?? null;
    },
    async findMany(args?: { where?: Record<string, unknown>; orderBy?: Record<string, "asc" | "desc"> }) {
      return orderRows(rows().filter((row) => matches(row, args?.where)), args?.orderBy);
    },
    async update(args: { where: Record<string, unknown>; data: Record<string, unknown> }) {
      const row = rows().find((item) => matches(item, args.where));
      if (!row) throw new Error(`full-route harness update missed ${name}`);
      if (name === "message" && typeof args.data.message === "string" && args.data.message !== row.message) {
        trace.push(`db:message.update:${String(args.data.message).slice(0, 48)}`);
      }
      Object.assign(row, args.data);
      return row;
    },
    async updateMany(args: { where?: Record<string, unknown>; data: Record<string, unknown> }) {
      let count = 0;
      for (const row of rows()) {
        if (!matches(row, args.where)) continue;
        Object.assign(row, args.data);
        count += 1;
      }
      return { count };
    },
    async delete(args: { where: Record<string, unknown> }) {
      const index = rows().findIndex((row) => matches(row, args.where));
      if (index < 0) throw new Error(`full-route harness delete missed ${name}`);
      tables[name].splice(index, 1);
      return { id: args.where.id };
    },
    async count(args?: { where?: Record<string, unknown> }) {
      return rows().filter((row) => matches(row, args?.where)).length;
    },
  };
}

function refuse(method: string): never {
  throw new Error(`full-route harness blocked Prisma ${method}`);
}

export const prisma = {
  conversation: tableApi("conversation"),
  message: tableApi("message"),
  reflectionRun: tableApi("reflectionRun"),
  thread: tableApi("thread"),
  insight: tableApi("insight"),
  user: tableApi("user"),
  marketingConversionEvent: tableApi("marketingConversionEvent"),
  $queryRaw: async () => {
    trace.push("db:queryRaw:empty");
    return [];
  },
  $queryRawUnsafe: async () => refuse("$queryRawUnsafe"),
  $executeRaw: async () => refuse("$executeRaw"),
  $executeRawUnsafe: async () => refuse("$executeRawUnsafe"),
  $connect: async () => refuse("$connect"),
  $disconnect: async () => refuse("$disconnect"),
  $transaction: async () => refuse("$transaction"),
};

const EXTRACTION_MARK = "reflection extraction system";

export function installIsolatedFetch(): void {
  const original = globalThis.fetch;
  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    let host = url;
    try {
      host = new URL(url).host;
    } catch {
      host = url;
    }
    fetchHosts.push(host);
    if (host !== "api.openai.com" || !url.includes("/v1/chat/completions")) {
      throw new Error(`full-route harness blocked fetch ${url}`);
    }
    const body = JSON.parse(String(init?.body ?? "{}")) as {
      messages?: Array<{ content?: string }>;
    };
    const joined = (body.messages ?? []).map((message) => message.content ?? "").join("\n");
    if (joined.includes(EXTRACTION_MARK)) {
      trace.push("fetch:extract");
      return jsonResponse({
        choices: [
          {
            message: {
              content: JSON.stringify({
                trigger_label: "uncertain",
                emotion_label: "uncertain",
                interpretation_label: "uncertain",
                regulation_label: "pause",
                choice_label: "reassess",
                insight_candidate: "",
              }),
            },
          },
        ],
      });
    }
    const candidate = candidateQueue.shift();
    if (candidate == null) {
      throw new Error("full-route harness received a model call with no queued candidate");
    }
    trace.push("fetch:candidate");
    return jsonResponse({
      choices: [{ message: { content: candidate } }],
    });
  };
  void original;
}

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
