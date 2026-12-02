import type { Session } from '../types';
import { metaGet, metaSet } from './db';

const KEY = 'session';

export async function getSession(): Promise<Session> {
  const raw = await metaGet(KEY);
  if (!raw) return { userId: null, pendingContact: null };
  try {
    return JSON.parse(raw) as Session;
  } catch {
    return { userId: null, pendingContact: null };
  }
}

export async function updateSession(patch: Partial<Session>) {
  const current = await getSession();
  const next: Session = { ...current, ...patch };
  await metaSet(KEY, JSON.stringify(next));
  return next;
}

export async function clearSession() {
  await metaSet(KEY, JSON.stringify({ userId: null, pendingContact: null }));
}
