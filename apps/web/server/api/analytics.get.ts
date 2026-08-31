// Analytics endpoints — DuckDB-style queries over the SQLite substrate
import { getStorage } from '@valoric/storage';

export default defineEventHandler((event) => {
  const query = getQuery(event);
  const type = (query.type as string) || 'overview';
  const storage = getStorage();

  switch (type) {
    case 'cells': {
      return storage.getCellAnalytics();
    }
    case 'edge-functions': {
      // Which edge functions are most common
      return storage.query(`
        SELECT fn_kind, COUNT(*) as total, COUNT(DISTINCT app_id) as apps_using
        FROM edges GROUP BY fn_kind ORDER BY total DESC
      `);
    }
    case 'cell-types': {
      return storage.query(`
        SELECT cell_type, COUNT(*) as total_cells,
               COUNT(DISTINCT app_id) as apps_using
        FROM cells GROUP BY cell_type ORDER BY total_cells DESC
      `);
    }
    case 'generation-timeline': {
      return storage.query(`
        SELECT app_id, archetype, node_count, created_at,
               created_at - LAG(created_at) OVER (ORDER BY created_at) as gap_ms
        FROM generations ORDER BY created_at DESC LIMIT 50
      `);
    }
    case 'size-distribution': {
      return storage.query(`
        SELECT
          CASE
            WHEN node_count < 15 THEN 'small'
            WHEN node_count < 40 THEN 'medium'
            ELSE 'large'
          END as size_bucket,
          COUNT(*) as count,
          ROUND(AVG(byte_size), 0) as avg_bytes
        FROM apps GROUP BY size_bucket
      `);
    }
    default:
      return storage.getStats();
  }
});
