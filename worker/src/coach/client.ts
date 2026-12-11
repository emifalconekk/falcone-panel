import Anthropic from '@anthropic-ai/sdk';
import type { Env } from '../env';
import type { CoachClient } from './reply';

export function coachClient(env: Env): CoachClient | null {
  if (!env.ANTHROPIC_API_KEY) return null;
  const sdk = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  return { create: (params) => sdk.beta.messages.create(params) };
}
