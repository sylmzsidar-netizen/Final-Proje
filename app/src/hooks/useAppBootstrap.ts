import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { getUserById, needsOnboarding } from '../repository/usersRepo';
import type { Session, User } from '../types';

export function useAppBootstrap() {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    const init = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        let u: User | null = null;
        if (data.session?.user) {
          u = await getUserById(data.session.user.id);
        }
        if (!alive) return;
        setSession({ userId: data.session?.user.id ?? null, pendingContact: null });
        setUser(u);
        setReady(true);
      } catch (e) {
        if (!alive) return;
        setError(e instanceof Error ? e.message : 'Başlatılamadı');
        setReady(true);
      }
    };

    init();

    // Supabase auth state changesını dinle
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, sess) => {
      if (!alive) return;
      let u: User | null = null;
      if (sess?.user) {
        u = await getUserById(sess.user.id);
      }
      setSession({ userId: sess?.user.id ?? null, pendingContact: null });
      setUser(u);
    });

    return () => {
      alive = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const needsAuth = !session?.userId || !user;
  const needsProfile = !!user && needsOnboarding(user);

  return { ready, session, user, needsAuth, needsProfile, error };
}
