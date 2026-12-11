// Messages the coach writes on its own: one per new run, and the Sunday summary.
import { addDays, mondayOf } from '@panel/core';
import { threadIdFor } from '../db/queries';
import type { ActivityRow } from '../db/rows';
import { coachReply, type CoachClient } from './reply';
import { addMessage, createThread } from './thread';

async function kickoff(db: D1Database, client: CoachClient, threadId: string, prompt: string, today: string, purpose: string): Promise<void> {
  await addMessage(db, threadId, 'user', { blocks: [{ type: 'text', text: prompt }], hidden: true });
  await coachReply(db, client, threadId, today, purpose);
  await db.prepare('UPDATE threads SET unread = 1 WHERE id = ?').bind(threadId).run();
}

export async function analyzeRun(db: D1Database, client: CoachClient, activityId: string, today: string): Promise<string | null> {
  const run = await db.prepare('SELECT * FROM activities WHERE id = ?').bind(activityId).first<ActivityRow>();
  if (!run || run.analyzed_at || (await threadIdFor(db, 'workout', activityId))) return null;
  const threadId = await createThread(db, 'workout', run.name, activityId);
  const prompt = `Analizá la corrida ${activityId} del ${run.date} ("${run.name}"). Mirá el plan de esa semana y corridas parecidas de las últimas semanas antes de opinar.`;
  await kickoff(db, client, threadId, prompt, today, 'run_analysis');
  await db.prepare('UPDATE activities SET analyzed_at = ? WHERE id = ?').bind(new Date().toISOString(), activityId).run();
  return threadId;
}

/** Sunday: the summary of the week that ends today. */
export async function weeklySummary(db: D1Database, client: CoachClient, today: string): Promise<string | null> {
  const weekStart = mondayOf(today);
  if (await threadIdFor(db, 'week', weekStart)) return null;
  const threadId = await createThread(db, 'week', `Semana del ${Number(weekStart.slice(8))}/${Number(weekStart.slice(5, 7))}`, weekStart);
  const prompt = `Escribí el resumen de la semana del ${weekStart} al ${addDays(weekStart, 6)}. Compará con la semana anterior.`;
  await kickoff(db, client, threadId, prompt, today, 'weekly_summary');
  return threadId;
}
