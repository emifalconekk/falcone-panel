/** INSERT ... ON CONFLICT DO UPDATE for a plain object whose keys are column names. */
export function upsert(db: D1Database, table: string, key: string, row: Record<string, unknown>): D1PreparedStatement {
  const columns = Object.keys(row);
  const updates = columns.filter((c) => c !== key).map((c) => `${c} = excluded.${c}`);
  const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')}) ON CONFLICT (${key}) DO UPDATE SET ${updates.join(', ')}`;
  return db.prepare(sql).bind(...columns.map((c) => row[c] ?? null));
}
