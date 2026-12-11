// What the coach can look up or keep. Numbers come from code; the coach only explains them.
import type Anthropic from '@anthropic-ai/sdk';
import { isDate } from '../dates';
import { activitiesBetween, daysBetween, gymBetween, planBetween } from '../db/queries';

type Tool = Anthropic.Beta.Messages.BetaTool;

const RANGE = {
  type: 'object',
  properties: { from: { type: 'string', description: 'YYYY-MM-DD' }, to: { type: 'string', description: 'YYYY-MM-DD' } },
  required: ['from', 'to'],
  additionalProperties: false,
} as const;

export const TOOLS: Tool[] = [
  { name: 'get_days', description: 'Sleep, HRV, resting HR, Body Battery, calories and steps per day (max 62 days).', input_schema: RANGE },
  { name: 'get_activities', description: 'Runs, walks and strength sessions with distance, time, HR, load and effective VDOT (max 62 days).', input_schema: RANGE },
  { name: 'get_plan', description: 'Planned runs with their status (planned, done, missed) and gym days (max 62 days).', input_schema: RANGE },
  {
    name: 'remember',
    description: 'Keep a short durable fact about the athlete (an injury, a preference, a schedule constraint). Not for one-off details.',
    input_schema: {
      type: 'object',
      properties: { category: { type: 'string', enum: ['health', 'preference', 'schedule', 'general'] }, text: { type: 'string', maxLength: 500 } },
      required: ['category', 'text'],
      additionalProperties: false,
    },
  },
];

const MAX_DAYS = 62;

function validRange(input: { from?: unknown; to?: unknown }): input is { from: string; to: string } {
  if (!isDate(input.from) || !isDate(input.to) || input.from > input.to) return false;
  return (Date.parse(input.to) - Date.parse(input.from)) / 86_400_000 <= MAX_DAYS;
}

export async function runTool(db: D1Database, name: string, input: Record<string, unknown>): Promise<{ content: string; isError: boolean }> {
  const ok = (value: unknown) => ({ content: JSON.stringify(value), isError: false });
  if (name === 'remember') {
    const { category, text } = input;
    if (typeof category !== 'string' || typeof text !== 'string' || !text.trim() || text.length > 500) return { content: 'invalid input', isError: true };
    const now = new Date().toISOString();
    await db.prepare("INSERT INTO memory (category, text, source, created_at, updated_at) VALUES (?, ?, 'ai', ?, ?)").bind(category, text.trim(), now, now).run();
    return ok({ saved: true });
  }
  if (!validRange(input)) return { content: `from/to must be dates, from <= to, at most ${MAX_DAYS} days apart`, isError: true };
  if (name === 'get_days') return ok(await daysBetween(db, input.from, input.to));
  if (name === 'get_activities') return ok(await activitiesBetween(db, input.from, input.to));
  if (name === 'get_plan') return ok({ runs: await planBetween(db, input.from, input.to), gym: await gymBetween(db, input.from, input.to) });
  return { content: `unknown tool ${name}`, isError: true };
}
