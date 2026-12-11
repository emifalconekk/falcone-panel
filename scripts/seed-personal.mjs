// Loads the git-ignored personal/ folder (profile, plan, goals, coach context) into D1.
// Usage: node scripts/seed-personal.mjs [--remote]   (default: local database)
import { execSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const dir = join(root, 'personal');
const read = (name) => JSON.parse(readFileSync(join(dir, name), 'utf8'));
const sql = (v) => (v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replaceAll("'", "''")}'`);
const DAYS = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 };
const addDays = (date, n) => new Date(Date.parse(`${date}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

const statements = [];
const setting = (key, value) =>
  statements.push(`INSERT INTO settings (key, value) VALUES (${sql(key)}, ${sql(JSON.stringify(value))}) ON CONFLICT(key) DO UPDATE SET value = excluded.value;`);

setting('profile', read('profile.json'));
if (existsSync(join(dir, 'coach-context.md'))) setting('coachContext', readFileSync(join(dir, 'coach-context.md'), 'utf8'));

const weeks = read('plan.json');
setting('plan', weeks);
for (const week of weeks) {
  for (const s of week.sessions) {
    const date = addDays(week.monday, DAYS[s.day]);
    const id = `${week.monday}-${s.day}-${s.kind}`;
    // Re-seeding updates the content but keeps status and any move done in the app.
    statements.push(
      `INSERT INTO plan_sessions (id, date, kind, title, detail) VALUES (${sql(id)}, ${sql(date)}, ${sql(s.kind)}, ${sql(s.title)}, ${sql(JSON.stringify(s.main))}) ` +
        'ON CONFLICT(id) DO UPDATE SET kind = excluded.kind, title = excluded.title, detail = excluded.detail;',
    );
  }
}

statements.push('DELETE FROM goals;');
for (const g of read('goals.json')) {
  statements.push(
    `INSERT INTO goals (kind, distance_m, target_s, date, surface, wake_time, created_at) VALUES (${[g.kind, g.distanceM, g.targetSec, g.date, g.surface, g.wakeTime, new Date().toISOString()].map(sql).join(', ')});`,
  );
}

const file = join(mkdtempSync(join(tmpdir(), 'panel-seed-')), 'seed.sql');
writeFileSync(file, statements.join('\n'));
const where = process.argv.includes('--remote') ? '--remote' : '--local';
// One command string: npx is a .cmd on Windows and needs a shell; the only variable part is our temp path.
execSync(`npx wrangler d1 execute falcone-panel ${where} --file "${file}" -y`, { cwd: join(root, 'worker'), stdio: 'inherit' });
console.log(`Loaded ${statements.length} statements (${where}).`);
