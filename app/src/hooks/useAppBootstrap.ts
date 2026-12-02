import { useEffect, useState } from 'react';
import { getDb } from '../lib/db';
import { getSession } from '../lib/session';
import { getUserById, needsOnboarding } from '../repository/usersRepo';
import type { Session, User } from '../types';

export function useAppBootstrap() {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await getDb();
        const s = await getSession();
        let u: User | null = null;
        if (s.userId) u = await getUserById(s.userId);
        if (!alive) return;
        setSession(s);
        setUser(u);
        setReady(true);
      } catch (e) {
        if (!alive) return;
        setError(e instanceof Error ? e.message : 'Başlatılamadı');
        setReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const needsAuth = !session?.userId || !user;
  const needsProfile = !!user && needsOnboarding(user);

  return { ready, session, user, needsAuth, needsProfile, error };
}
