import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { initPiSdk, isPiBrowser } from '../lib/usePiSdk';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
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

  // Handles incomplete Pi payments without blocking the login flow
  function onIncompletePaymentFound(payment) {
    console.log("Incomplete Pi payment found:", payment);
    // Incomplete payments are logged only; they must never block login.
  }

  const signInWithPi = useCallback(async () => {
    setError(null);
    setLoading(true);

    try {
      // Chrome/desktop must never reach the Pi SDK
      if (!isPiBrowser()) {
        setLoading(false);
        return { success: false, fallback: true };
      }

      // NEVER call Pi.authenticate() until Pi.init() has resolved.
      // initPiSdk() runs Pi.init({ version: "2.0", sandbox: false }) on the live domain.
      const Pi = await initPiSdk();

      const result = await Pi.authenticate(["username", "payments"], onIncompletePaymentFound);

      const accessToken = result.accessToken;
      const piUser = result.user || {};
      const username = piUser.username || piUser.uid || "Pi User";

      // Save Pi username + accessToken to session
      sessionStorage.setItem("pi_accessToken", accessToken);
      sessionStorage.setItem("pi_username", username);

      const verifyRes = await fetch("/api/pi/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken, user: piUser }),
      });
      const verifyData = await verifyRes.json().catch(() => ({}));
      if (!verifyRes.ok || !verifyData.verified) {
        throw new Error(verifyData.error || "Pi verification failed");
      }

      console.log("[Pi login] Pi UID:", verifyData.user.uid, "Pi username:", verifyData.user.username);

      const user = {
        id: verifyData.user.uid,
        pi_uid: verifyData.user.uid,
        email: null,
        user_metadata: { username: verifyData.user.username, pi: true, provider: "pi" },
        aud: "authenticated",
      };

      // Fetch / create Pi profile row using Pi UID/username (no Supabase session required)
      try {
        const { data: existing, error: selErr } = await supabase
          .from("profiles")
          .select("*")
          .eq("pi_uid", verifyData.user.uid)
          .maybeSingle();
        console.log("[Pi login] profile lookup by pi_uid:", verifyData.user.uid, "->", existing ?? "not found", selErr?.message ?? "");
        if (!existing) {
          const { data: inserted, error: insErr } = await supabase.from("profiles").insert({
            pi_uid: verifyData.user.uid,
            pi_username: verifyData.user.username,
            full_name: null,
            email: null,
          }).select().maybeSingle();
          console.log("[Pi login] profile insert:", inserted ?? "no row", insErr?.message ?? "");
          if (inserted) setProfile(inserted);
        } else {
          setProfile(existing);
        }
      } catch (pErr) {
        console.warn("[signInWithPi] Profile upsert unavailable:", pErr.message);
        setProfile({ pi_uid: verifyData.user.uid, pi_username: verifyData.user.username });
      }

      setUser(user);
      setLoading(false);
      return { success: true, user };
    } catch (err) {
      setLoading(false);
      const msg = /init|SDK|not initialized|load/i.test(err.message)
        ? "Pi SDK failed to init - check Mainnet domain validation"
        : "Pi login failed, try Email login";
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
      profile,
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