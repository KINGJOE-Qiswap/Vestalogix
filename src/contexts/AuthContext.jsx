import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPiBrowser, setIsPiBrowser] = useState(false);

  useEffect(() => {
    // Detect Pi Browser (userAgent contains 'Pi' or window.Pi is defined)
    const detected =
      typeof window !== 'undefined' &&
      (window.navigator.userAgent.includes('Pi') || window.Pi !== undefined);
    setIsPiBrowser(detected);

    // Check for existing session on load
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        setError(error.message);
      }
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithPi = useCallback(async () => {
    setError(null);
    setLoading(true);

    try {
      // Check if we're in Pi Browser
      const isPiBrowser = window.navigator.userAgent.includes('Pi') ||
                          window.Pi !== undefined;

      if (!isPiBrowser) {
        // Not in Pi Browser - show fallback login
        setError('Not in Pi Browser. Using email/password fallback.');
        return { success: false, fallback: true };
      }

      // Real Pi SDK authentication
      if (typeof window.Pi === 'undefined') {
        throw new Error('Pi SDK not loaded. Please open this app in Pi Browser.');
      }

      const result = await window.Pi.authenticate({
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
      setError(msg);
      setLoading(false);
      return { success: false, error: msg };
    }
  }, []);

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
      isPiBrowser,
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