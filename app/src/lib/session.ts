import { supabase } from './supabase';
import type { Session } from '../types';

export async function getSession(): Promise<Session> {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id ?? null;
  return { userId, pendingContact: null };
}

export async function updateSession(patch: Partial<Session>) {
  // Supabase Auth session'ı otomatik yönetir; burada yalnızca uyumluluk için döndürülüyor.
  const current = await getSession();
  return { ...current, ...patch } as Session;
}

export async function clearSession() {
  await supabase.auth.signOut();
}
