import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [piLoading, setPiLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [error, setError] = useState(null);
  const { signInWithPi, signInWithEmail, signUpWithEmail, clearError } = useAuth();
  const navigate = useNavigate();

  const handlePiLogin = async () => {
    setError(null);
    setPiLoading(true);
    try {
      const r = await signInWithPi();
      if (r.success) { navigate("/shipper"); }
      else if (r.fallback) { setError("Not in Pi Browser. Use email login below."); }
      else { setError(r.error || "Pi auth failed"); }
    } catch (e) { setError(e.message || "Pi auth failed"); }
    finally { setPiLoading(false); }
  };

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
    try {
      if (isLogin) {
        const r = await signInWithEmail(email, password);
        if (r.success) { navigate("/shipper"); }
        else { setError(r.error || "Login failed"); }
      } else {
        const r = await signUpWithEmail(email, password, nm?.value || "");
        if (r.success) {
          if (r.requiresConfirmation) {
            setError("Account created! Please check your email to confirm your address before logging in.");
          } else {
            navigate("/shipper");
          }
        } else {
          setError(r.error || "Sign up failed");
        }
      }
    } catch (e) { setError(e.message || "Auth failed"); }
    finally { setEmailLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 text-white">
      <div className="w-full max-w-md bg-slate-900 rounded-xl shadow-2xl p-8 border border-white/10">
        <div className="text-center mb-8">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold mx-auto mb-3">V</div>
          <h2 className="text-2xl font-bold text-white mb-2">{isLogin ? "Login to Vestalogix" : "Create Account"}</h2>
          <p className="text-sm text-slate-400">{isLogin ? "Sign in to manage shipments" : "Join Vestalogix today"}</p>
        </div>
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-900/20 border border-red-500/30 text-red-400 text-sm">{error}<button onClick={clearError} className="ml-2 text-slate-400 hover:text-white text-xs">x</button></div>
        )}
        <button onClick={handlePiLogin} disabled={piLoading} className={piLoading ? "w-full mb-6 px-6 py-3 rounded-lg text-white font-semibold flex items-center justify-center gap-2 opacity-70 cursor-not-allowed bg-blue-600" : "w-full mb-6 px-6 py-3 rounded-lg text-white font-semibold flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30"}>
          {piLoading ? (<div className="animate-spin inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>) : (<><span>🟣</span> Continue with Pi Network</>)}
        </button>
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
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
            <input name="password" type="password" placeholder="Password" required className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all" />
          </div>
          <button type="submit" disabled={emailLoading} className={emailLoading ? "w-full py-3 rounded-lg text-white font-semibold opacity-70 cursor-not-allowed bg-blue-600" : "w-full py-3 rounded-lg text-white font-semibold bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30"}>{emailLoading ? "Processing..." : isLogin ? "Login" : "Sign Up"}</button>
        </form>
        <p className="text-center text-sm mt-6 text-slate-400">{isLogin ? "Don't have an account?" : "Already have an account?"}<button onClick={() => setIsLogin(!isLogin)} className="text-blue-400 font-semibold hover:text-blue-300">{isLogin ? "Sign Up" : "Login"}</button></p>
        <p className="text-center text-xs text-slate-500 mt-4">Open in Pi Browser for Pi Network login</p>
      </div>
    </div>
  );
}
