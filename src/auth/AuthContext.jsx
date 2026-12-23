import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { API_ME } from '../services/api';

const AuthContext = createContext({
  enabled: false, loading: false, user: null, status: null, admin: false,
  signIn: () => {}, signOut: () => {}, getToken: async () => null, setStatus: () => {},
});

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [me, setMe] = useState(null);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const token = session?.access_token;

  useEffect(() => {
    if (!token) {
      setMe(null);
      return;
    }
    fetch(API_ME, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then(setMe)
      .catch(() => setMe(null));
  }, [token]);

  const signIn = useCallback(
    () => supabase?.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/check` } }),
    [],
  );
  const signOut = useCallback(async () => {
    await supabase?.auth.signOut();
    setMe(null);
  }, []);
  const getToken = useCallback(async () => {
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  }, []);
  const setStatus = useCallback((status) => setMe((m) => (m ? { ...m, status } : m)), []);

  const value = useMemo(
    () => ({ enabled: Boolean(supabase), loading, user: session?.user ?? null, status: me?.status ?? null, admin: Boolean(me?.admin), signIn, signOut, getToken, setStatus }),
    [loading, session, me, signIn, signOut, getToken, setStatus],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);