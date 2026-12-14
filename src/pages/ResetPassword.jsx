import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useToast } from "../contexts/ToastContext";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    // Clear any existing session before reset
    supabase.auth.signOut();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (password.length < 6) {
        showToast("Password must be at least 6 characters.", "error");
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        showToast("Passwords do not match.", "error");
        setLoading(false);
        return;
      }

      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      setDone(true);
      showToast("Password reset successful. You can now log in.", "success");
    } catch (err) {
      showToast(err.message || "Reset failed", "error");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 text-white">
        <div className="w-full max-w-md bg-slate-900 rounded-xl shadow-2xl p-8 border border-white/10 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Password reset complete</h2>
          <p className="text-sm text-slate-400 mb-6">Your password has been updated successfully.</p>
          <button
            onClick={() => navigate("/auth")}
            className="w-full py-3 rounded-lg text-white font-semibold bg-blue-600 hover:bg-blue-500"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 text-white">
      <div className="w-full max-w-md bg-slate-900 rounded-xl shadow-2xl p-8 border border-white/10">
        <div className="text-center mb-8">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold mx-auto mb-3">V</div>
          <h2 className="text-2xl font-bold text-white mb-2">Reset Password</h2>
          <p className="text-sm text-slate-400">Enter your new password.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">New Password</label>
            <input
              name="password"
              type="password"
              placeholder="New Password (min 6 chars)"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Confirm Password</label>
            <input
              name="confirmPassword"
              type="password"
              placeholder="Confirm Password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={6}
              className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className={loading ? "w-full py-3 rounded-lg text-white font-semibold opacity-70 cursor-not-allowed bg-blue-600" : "w-full py-3 rounded-lg text-white font-semibold bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30"}
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}