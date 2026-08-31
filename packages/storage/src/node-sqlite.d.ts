// Type declarations for node:sqlite (Node 23.8+)
declare module 'node:sqlite' {
  type SQLValue = string | number | bigint | Uint8Array | null;

  interface RunResult {
    changes: number;
    lastInsertRowid: number | bigint;
  }

  interface StatementSync {
    run(...params: SQLValue[]): RunResult;
    get(...params: SQLValue[]): Record<string, unknown> | undefined;
    all(...params: SQLValue[]): Record<string, unknown>[];
  }

  interface DatabaseSync {
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
    close(): void;
    pragma(sql: string): unknown;
  }

  const DatabaseSync: new (path: string) => DatabaseSync;

  export { DatabaseSync };
}
