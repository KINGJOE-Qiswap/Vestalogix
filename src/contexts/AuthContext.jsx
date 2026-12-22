import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { initPiSdk, isPiBrowser } from '../lib/usePiSdk';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [piBrowser, setPiBrowser] = useState(false);

  // Refs to prevent infinite re-render loops from repeated onAuthStateChange fires
  // (Supabase can fire onAuthStateChange on every token refresh / session check)
  const isMounted = useRef(false);
  const lastUserId = useRef(null);

  useEffect(() => {
    isMounted.current = true;

    // Detect Pi Browser (window.Pi defined or userAgent includes 'PiBrowser')
    setPiBrowser(isPiBrowser());

    // Guard: if Supabase client failed to init, never stay stuck in loading state
    if (!supabase) {
      console.warn('[Vestalogix] Supabase client unavailable — auth will be offline');
      if (user !== null) setUser(null);
      if (loading) setLoading(false);
      return;
    }

    // Check for existing session on load (supabase persists session in localStorage)
    supabase.auth.getSession().then(({ data: { session }, error: sessionError }) => {
      if (!isMounted.current) return;
      const u = session?.user ?? null;
      if (u?.id !== lastUserId.current) {
        lastUserId.current = u?.id ?? null;
        setUser(u);
      }
      if (loading) setLoading(false);
    }).catch(() => {
      // Supabase may be misconfigured (missing env vars) — never stay stuck in loading state
      if (!isMounted.current) return;
      if (user !== null) setUser(null);
      if (loading) setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted.current) return;
      const u = session?.user ?? null;
      // Only update React state when the user id actually changes — prevents
      // infinite re-render loops when Supabase re-fires onAuthStateChange with
      // a new object reference for the same user.
      if (u?.id !== lastUserId.current) {
        lastUserId.current = u?.id ?? null;
        setUser(u);
      }
      if (loading) setLoading(false);
    });

    return () => {
      isMounted.current = false;
      subscription.unsubscribe();
    };
  }, []);

  const signInWithPi = useCallback(async () => {
    setError(null);
    setLoading(true);

    try {
      // Chrome/desktop must never reach the Pi SDK
      if (!isPiBrowser()) {
        return { success: false, fallback: true };
      }

      // NEVER call Pi.authenticate() until Pi.init() has resolved
      const Pi = await initPiSdk();

      const result = await Pi.authenticate({
        scope: 'username payments',
      });

      if (result.error) {
        throw new Error(result.error.message || 'Pi authentication failed');
      }

      const { access_token, username } = result;

      // Sign in to Supabase with the Pi access token
      const { data, error: supabaseError } = await supabase.auth.signInWithIdToken({
        provider: 'pi',
        token: access_token,
      });

      if (supabaseError) throw supabaseError;

      if (data.user) {
        setUser(data.user);
        // Ensure profile exists in profiles table
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: data.user.id,
            username: username || data.user.email,
            pi_username: username,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'id' });

        if (profileError) console.warn('Profile upsert warning:', profileError.message);
      }

      return { success: true, user: data.user };
    } catch (err) {
      const msg = err.message || 'Authentication failed';
      if (/init|SDK|not initialized/i.test(msg)) {
        setError('Pi SDK failed to init - check Mainnet domain validation');
      } else {
        setError(msg);
      }
      setLoading(false);
      return { success: false, error: msg };
    }
  }, []);

  // Email login works INDEPENDENTLY of Pi - Pi failures never block this flow
  const signInWithEmail = useCallback(async (email, password) => {
    setError(null);
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (err) {
      const msg = err.message || 'Login failed';
      setError(msg);
      setLoading(false);
      return { success: false, error: msg };
    }
  }, []);

  // Email signup works INDEPENDENTLY of Pi - Pi failures never block this flow
  const signUpWithEmail = useCallback(async (email, password, fullName) => {
    setError(null);
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      setLoading(false);
      if (error) throw error;
      // If data.user is null, email confirmation is required (Supabase setting)
      if (!data.user) {
        return { success: true, requiresConfirmation: true, user: null };
      }
      return { success: true, user: data.user, requiresConfirmation: false };
    } catch (err) {
      const msg = err.message || 'Sign up failed';
      setError(msg);
      setLoading(false);
      return { success: false, error: msg };
    }
  }, []);

  const signOut = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      await supabase.auth.signOut();
      setUser(null);
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Sign out failed');
      setLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      error,
      isPiBrowser: piBrowser,
      signInWithPi,
      signInWithEmail,
      signUpWithEmail,
      signOut,
      clearError: () => setError(null),
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};