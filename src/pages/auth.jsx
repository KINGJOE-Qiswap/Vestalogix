import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { useNavigate, Link } from "react-router-dom";
import { isPiBrowser } from "../lib/usePiSdk";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [emailLoading, setEmailLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [piLoading, setPiLoading] = useState(false);
  const [piError, setPiError] = useState(null);
  const { signInWithEmail, signUpWithEmail, signInWithPi, clearError } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Show toast when auth error occurs
  useEffect(() => {
    if (error) {
      showToast(error, 'error');
    }
  }, [error, showToast]);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setEmailLoading(true);
    const em = e.target.elements.email;
    const pw = e.target.elements.password;
    const nm = e.target.elements.fullName;
    if (!em || !pw) return;
    const email = em.value;
    const password = pw.value;

    // Password min 6 chars - clear error if too short
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setEmailLoading(false);
      return;
    }
    try {
      if (isLogin) {
        const r = await signInWithEmail(email, password);
        if (r.success) { navigate("/dashboard", { replace: true }); }
        else { setError(r.error || "Login failed"); }
      } else {
        const r = await signUpWithEmail(email, password, nm?.value || "");
        if (r.success) {
          if (r.requiresConfirmation) {
            setError("Account created! Please check your email to confirm your address before logging in.");
          } else {
            navigate("/dashboard", { replace: true });
          }
        } else {
          setError(r.error || "Sign up failed");
        }
      }
    } catch (e) { setError(e.message || "Auth failed"); }
    finally { setEmailLoading(false); }
  };

  const handlePiLogin = async () => {
    setError(null);
    setPiLoading(true);
    setPiError(null);
    try {
      const r = await signInWithPi();
      if (r.success) {
        navigate("/dashboard", { replace: true });
      } else {
        setPiError(r.error || "Pi login failed, try Email login");
      }
    } catch (e) {
      setPiError("Pi login failed, try Email login");
    } finally {
      setPiLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 text-white">
      <div className="w-full max-w-md bg-slate-900 rounded-xl shadow-2xl p-8 border border-white/10">
        <div className="text-center mb-8">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold mx-auto mb-3">V</div>
          <h2 className="text-2xl font-bold text-white mb-2">{isLogin ? "Login to Vestalogix" : "Create Account"}</h2>
          <p className="text-sm text-slate-400">{isLogin ? "Sign in to manage shipments" : "Join Vestalogix today"}</p>
        </div>
        {isPiBrowser() && (
          <div className="space-y-3 mb-6">
            <button
              type="button"
              onClick={handlePiLogin}
              disabled={piLoading}
              className="w-full bg-purple-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-purple-800 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
            >
              {piLoading ? "Signing in with Pi..." : "Continue with Pi"}
            </button>
            <p className="text-center text-xs text-slate-400">Pi login works inside Pi Browser only</p>
            {piError && (
              <p className="text-center text-sm text-red-600" role="alert">{piError}</p>
            )}
          </div>
        )}
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/20"></span></div>
          <span className="relative px-4 text-xs font-medium text-slate-500 bg-slate-900">Or continue with email</span>
        </div>
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
              <input name="fullName" type="text" placeholder="Full Name" required className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Email Address</label>
            <input name="email" type="email" placeholder="Email Address" required className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all" />
          </div>
          <div className="relative">
            <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              required
              minLength={6}
              className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              {showPassword ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.482 7.225 8.016 4.5 12 4.5c3.984 0 8.518 2.725 9.542 7.5M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A18.6 18.6 0 0112 16c-2.366 0-4.612.66-6.582 1.825M18 12a6 6 0 00-9 0 6 6 0 009 0zm-9 0a3 3 0 01-3-3 3 3 0 013-3 3 3 0 013 3 3 3 0 01-3 3zM12 6.75a3 3 0 11-6 0 3 3 0 016 0zM11.25 15c-.466 0-.909-.1-1.31-.27a3 3 0 01-2.19-2.19c-.17-.401-.27-.844-.27-1.31 0-.762.302-1.457.805-2.018a3 3 0 012.19-2.19c.401-.17.844-.27 1.31-.27.762 0 1.457.302 2.018.805a3 3 0 012.19 2.19c.17.401.27.844.27 1.31 0 .762-.302 1.457-.805 2.018a3 3 0 01-2.19 2.19z" />
                </svg>
              )}
            </button>
          </div>
          <button type="submit" disabled={emailLoading} className={emailLoading ? "w-full py-3 rounded-lg text-white font-semibold opacity-70 cursor-not-allowed bg-blue-600" : "w-full py-3 rounded-lg text-white font-semibold bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30"}>{emailLoading ? "Processing..." : isLogin ? "Login" : "Sign Up"}</button>
        </form>
        <p className="text-center text-sm mt-6 text-slate-400">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button onClick={() => setIsLogin(!isLogin)} className="text-blue-400 font-semibold hover:text-blue-300">{isLogin ? "Sign Up" : "Login"}</button>
        </p>
        {/* Forgot Password link (login only) */}
        {isLogin && (
          <p className="text-center text-xs text-slate-400 mt-2">
            <Link to="/forgot-password" className="text-blue-400 hover:text-blue-300 underline underline-offset-2">Forgot Password?</Link>
          </p>
        )}
      </div>
    </div>
  );
}
