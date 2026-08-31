// ============================================================
// VALORIC STORAGE — SQLite (node:sqlite) + DuckDB analytics
//
// SQLite (WAL mode):    concurrent-safe app storage, zero native deps
// DuckDB:               analytical queries over the IR substrate
//
// The IR you generate is the data you query. Every page is a typed
// document — and now every typed document is persistent + queryable.
//
// Key insight (from the MotherDuck/WAL/GIS brief):
//   - WAL mode allows concurrent reads while writing (no "database locked")
//   - DuckDB reads SQLite files directly for ASOF joins, sampling, pivot
//   - MotherDuck pushes local analytics to cloud for team collaboration
//   - SpatiaLite + DuckDB spatial = GIS over your app data
// ============================================================

import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// ──────────────────────────────────────────────────────────────
//  SCHEMA
// ──────────────────────────────────────────────────────────────

const SCHEMA = `
CREATE TABLE IF NOT EXISTS apps (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  archetype TEXT NOT NULL,
  intent TEXT NOT NULL,
  ir_json NOT NULL,
  ir_version INTEGER DEFAULT 0,
  ssg_html TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  generated_ms INTEGER,
  node_count INTEGER,
  cell_count INTEGER,
  edge_count INTEGER,
  byte_size INTEGER
);

CREATE TABLE IF NOT EXISTS generations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  app_id TEXT REFERENCES apps(id),
  intent TEXT NOT NULL,
  archetype TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  generated_ms INTEGER,
  node_count INTEGER
);

CREATE TABLE IF NOT EXISTS cells (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  app_id TEXT REFERENCES apps(id),
  cell_id TEXT NOT NULL,
  cell_type TEXT NOT NULL,
  init_kind TEXT,
  init_value TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS edges (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  app_id TEXT REFERENCES apps(id),
  src_kind TEXT NOT NULL,
  src_value TEXT NOT NULL,
  fn_kind TEXT NOT NULL,
  dst_node TEXT NOT NULL,
  slot TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS app_tags (
  app_id TEXT REFERENCES apps(id),
  tag TEXT NOT NULL,
  PRIMARY KEY (app_id, tag)
);

CREATE INDEX IF NOT EXISTS idx_apps_archetype ON apps(archetype);
CREATE INDEX IF NOT EXISTS idx_apps_created ON apps(created_at);
CREATE INDEX IF NOT EXISTS idx_generations_created ON generations(created_at);
CREATE INDEX IF NOT EXISTS idx_cells_app ON cells(app_id);
CREATE INDEX IF NOT EXISTS idx_edges_app ON edges(app_id);
`;

// ──────────────────────────────────────────────────────────────
//  TYPES
// ──────────────────────────────────────────────────────────────

export interface StoredApp {
  id: string;
  name: string;
  archetype: string;
  intent: string;
  ir_json: string;
  ir_version: number;
  ssg_html: string | null;
  created_at: number;
  updated_at: number;
  generated_ms: number | null;
  node_count: number;
  cell_count: number;
  edge_count: number;
  byte_size: number;
}

export interface GenerationStats {
  total: number;
  byArchetype: Record<string, number>;
  avgNodes: number;
  avgBytes: number;
  recentGenerations: Array<{
    id: string;
    name: string;
    archetype: string;
    created_at: number;
    node_count: number;
  }>;
}

// ──────────────────────────────────────────────────────────────
//  STORAGE CLASS
// ──────────────────────────────────────────────────────────────

export class ValoricStorage {
  private db: DatabaseSync;

  constructor(dbPath?: string) {
    const path = dbPath || resolve(process.cwd(), 'data', 'valoric.db');
    const dir = resolve(path, '..');
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

    this.db = new DatabaseSync(path);
    this.init();
  }

  private init() {
    // WAL mode: the key to safe concurrency.
    // DuckDB can read a consistent snapshot while the app writes.
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec('PRAGMA synchronous = NORMAL;');
    this.db.exec('PRAGMA foreign_keys = ON;');
    this.db.exec(SCHEMA);
  }

  saveApp(app: {
    id: string;
    name: string;
    archetype: string;
    intent: string;
    ir: unknown;
    ssgHtml?: string;
    generatedMs?: number;
    tags?: string[];
  }): string {
    const now = Date.now();
    const irJson = JSON.stringify(app.ir);
    const ir = app.ir as any;

    const nodeCount = countNodes(ir.root?.k || ir.root);
    const cellCount = ir.cells?.length || 0;
    const edgeCount = ir.edges?.length || 0;
    const byteSize = app.ssgHtml ? new Blob([app.ssgHtml]).size : 0;

    // Upsert app
    this.db
      .prepare(`
      INSERT INTO apps (id, name, archetype, intent, ir_json, ssg_html, created_at, updated_at, generated_ms, node_count, cell_count, edge_count, byte_size)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name=excluded.name, ir_json=excluded.ir_json, ssg_html=excluded.ssg_html,
        updated_at=excluded.updated_at, ir_version=ir_version+1
    `)
      .run(
        app.id,
        app.name,
        app.archetype,
        app.intent,
        irJson,
        app.ssgHtml || null,
        now,
        now,
        app.generatedMs || null,
        nodeCount,
        cellCount,
        edgeCount,
        byteSize,
      );

    // Log generation
    this.db
      .prepare(`
      INSERT INTO generations (app_id, intent, archetype, created_at, generated_ms, node_count)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
      .run(
        app.id,
        app.intent,
        app.archetype,
        now,
        app.generatedMs || null,
        nodeCount,
      );

    // Flatten cells for DuckDB analytics
    if (ir.cells?.length) {
      const stmt = this.db.prepare(`
        INSERT INTO cells (app_id, cell_id, cell_type, init_kind, init_value, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      for (const cell of ir.cells) {
        stmt.run(
          app.id,
          cell.id,
          cell.ty?.kind != null ? String(cell.ty.kind) : 'unknown',
          cell.init?.kind != null ? String(cell.init.kind) : null,
          cell.init ? JSON.stringify(cell.init) : null,
          now,
        );
      }
    }

    // Flatten edges for DuckDB analytics
    if (ir.edges?.length) {
      const stmt = this.db.prepare(`
        INSERT INTO edges (app_id, src_kind, src_value, fn_kind, dst_node, slot, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      for (const edge of ir.edges) {
        const srcKind = edge.src.kind === 0 ? 'SCell' : 'SField';
        const srcVal =
          edge.src.kind === 0 ? (edge.src as any).id : (edge.src as any).name;
        stmt.run(
          app.id,
          srcKind,
          String(srcVal || ''),
          `F${edge.fn.kind}`,
          edge.dst,
          edge.slot === 0 ? 'SText' : 'SLabel',
          now,
        );
      }
    }

    // Tags
    if (app.tags?.length) {
      const stmt = this.db.prepare(
        'INSERT OR IGNORE INTO app_tags (app_id, tag) VALUES (?, ?)',
      );
      for (const tag of app.tags) stmt.run(app.id, tag);
    }

    return app.id;
  }

  getApp(id: string): StoredApp | null {
    return this.db
      .prepare('SELECT * FROM apps WHERE id = ?')
      .get(id) as unknown as StoredApp | null;
  }

  listApps(limit = 50, offset = 0): StoredApp[] {
    return this.db
      .prepare('SELECT * FROM apps ORDER BY created_at DESC LIMIT ? OFFSET ?')
      .all(limit, offset) as any as StoredApp[];
  }

  listByArchetype(archetype: string, limit = 20): StoredApp[] {
    return this.db
      .prepare(
        'SELECT * FROM apps WHERE archetype = ? ORDER BY created_at DESC LIMIT ?',
      )
      .all(archetype, limit) as any as StoredApp[];
  }

  deleteApp(id: string): boolean {
    const result = this.db.prepare('DELETE FROM apps WHERE id = ?').run(id);
    return result.changes > 0;
  }

  getStats(): GenerationStats {
    const total = (
      this.db.prepare('SELECT COUNT(*) as c FROM apps').get() as any
    ).c;
    const byArchetype = this.db
      .prepare('SELECT archetype, COUNT(*) as c FROM apps GROUP BY archetype')
      .all() as any as Array<{ archetype: string; c: number }>;
    const avgNodes =
      (this.db.prepare('SELECT AVG(node_count) as avg FROM apps').get() as any)
        ?.avg || 0;
    const avgBytes =
      (this.db.prepare('SELECT AVG(byte_size) as avg FROM apps').get() as any)
        ?.avg || 0;
    const recent = this.db
      .prepare(
        'SELECT id, name, archetype, created_at, node_count FROM apps ORDER BY created_at DESC LIMIT 10',
      )
      .all() as any as GenerationStats['recentGenerations'];

    const archetypeMap: Record<string, number> = {};
    for (const row of byArchetype) archetypeMap[row.archetype] = row.c;

    return {
      total,
      byArchetype: archetypeMap,
      avgNodes: Math.round(avgNodes),
      avgBytes: Math.round(avgBytes),
      recentGenerations: recent,
    };
  }

  getCellAnalytics(): Array<{
    cell_id: string;
    app_count: number;
    types: string;
  }> {
    return this.db
      .prepare(`
      SELECT cell_id, COUNT(DISTINCT app_id) as app_count, GROUP_CONCAT(DISTINCT cell_type) as types
      FROM cells GROUP BY cell_id ORDER BY app_count DESC LIMIT 20
    `)
      .all() as any as Array<{
      cell_id: string;
      app_count: number;
      types: string;
    }>;
  }

  query(
    sql: string,
    params: ReadonlyArray<string | number | bigint | null> = [],
  ): unknown[] {
    return this.db.prepare(sql).all(...params) as unknown[];
  }

  checkpoint() {
    this.db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
  }
  close() {
    this.checkpoint();
    this.db.close();
  }
}

// ──────────────────────────────────────────────────────────────
//  DUCKDB ANALYTICS
// ──────────────────────────────────────────────────────────────

export class ValoricAnalytics {
  /**
   * Generate DuckDB SQL for analytical patterns over the SQLite data.
   * Run these inside DuckDB (local or MotherDuck) after attaching the SQLite file.
   *
   * DuckDB reads SQLite directly: ATTACH 'valoric.db' AS sqlite_db;
   */
  constructor(private sqlitePath: string) {}

  /** ASOF join: match each generation with the previous to compute time gaps */
  generationTimeline(): string {
    return `
      SELECT app_id, archetype, node_count, created_at,
             created_at - LAG(created_at) OVER (ORDER BY created_at) as gap_ms
      FROM generations ORDER BY created_at DESC LIMIT 100;
    `;
  }

  /** Randomized sampling for ML training — no need to load all rows */
  sample(table: string, percent: number): string {
    return `SELECT * FROM ${table} USING SAMPLE ${percent}% (bernoulli);`;
  }

  /** Pivot: apps by archetype and size bucket */
  pivotArchetypes(): string {
    return `
      SELECT archetype,
        COUNT(*) as total,
        COUNT(CASE WHEN node_count < 20 THEN 1 END) as small,
        COUNT(CASE WHEN node_count BETWEEN 20 AND 50 THEN 1 END) as medium,
        COUNT(CASE WHEN node_count > 50 THEN 1 END) as large,
        ROUND(AVG(byte_size), 0) as avg_bytes
      FROM apps GROUP BY archetype ORDER BY total DESC;
    `;
  }

  /** Cell type usage across all apps */
  cellUsage(): string {
    return `
      SELECT cell_type, COUNT(*) as total_cells,
             COUNT(DISTINCT app_id) as apps_using
      FROM cells GROUP BY cell_type ORDER BY total_cells DESC;
    `;
  }

  /** Edge function wiring patterns */
  edgeWiring(): string {
    return `
      SELECT fn_kind, COUNT(*) as total, COUNT(DISTINCT app_id) as apps_using
      FROM edges GROUP BY fn_kind ORDER BY total DESC;
    `;
  }

  /** Push local analytics to MotherDuck for team sharing */
  pushToMotherDuck(mdDatabase: string): string {
    return `
      ATTACH '${mdDatabase}' AS md;
      CREATE TABLE IF NOT EXISTS md.valoric_analytics AS SELECT * FROM apps WHERE 1=0;
      INSERT INTO md.valoric_analytics SELECT * FROM apps;
    `;
  }
}

// ──────────────────────────────────────────────────────────────
//  HELPERS
// ──────────────────────────────────────────────────────────────

function countNodes(k: any): number {
  if (!k) return 0;
  let count = 1;
  if (k.kids) for (const kid of k.kids) count += countNodes(kid.k);
  return count;
}

let _storage: ValoricStorage | null = null;
export function getStorage(dbPath?: string): ValoricStorage {
  if (!_storage) _storage = new ValoricStorage(dbPath);
  return _storage;
}
