// Threads keep every content block the API returned, so later turns resend them unchanged.
import type Anthropic from '@anthropic-ai/sdk';
import type { MessageRow, ThreadRow } from '../db/rows';

type Block = Anthropic.Beta.Messages.BetaContentBlockParam;
export type Stored = { blocks: Block[]; hidden?: boolean };

export async function createThread(db: D1Database, kind: ThreadRow['kind'], title: string, ref: string | null = null): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await db.prepare('INSERT INTO threads (id, kind, title, ref, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)').bind(id, kind, title, ref, now, now).run();
  return id;
}

export async function addMessage(db: D1Database, threadId: string, role: MessageRow['role'], stored: Stored): Promise<void> {
  const now = new Date().toISOString();
  await db.batch([
    db.prepare('INSERT INTO messages (thread_id, role, content, created_at) VALUES (?, ?, ?, ?)').bind(threadId, role, JSON.stringify(stored), now),
    db.prepare('UPDATE threads SET updated_at = ? WHERE id = ?').bind(now, threadId),
  ]);
}

export async function readMessages(db: D1Database, threadId: string): Promise<(MessageRow & { stored: Stored })[]> {
  const { results } = await db.prepare('SELECT * FROM messages WHERE thread_id = ? ORDER BY id').bind(threadId).all<MessageRow>();
  return results.map((m) => ({ ...m, stored: JSON.parse(m.content) as Stored }));
}

export function textOf(blocks: Block[]): string {
  return blocks
    .filter((b): b is Anthropic.Beta.Messages.BetaTextBlockParam => b.type === 'text')
    .map((b) => b.text)
    .join('\n\n')
    .trim();
}
