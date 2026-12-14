import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useToast } from "../contexts/ToastContext";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: "https://vestalogix.vercel.app/reset-password",
      });
      if (error) throw error;
      setSent(true);
      showToast("Check your email for reset link", "success");
    } catch (err) {
      showToast(err.message || "Failed to send reset email", "error");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 text-white">
        <div className="w-full max-w-md bg-slate-900 rounded-xl shadow-2xl p-8 border border-white/10 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Reset email sent</h2>
          <p className="text-sm text-slate-400 mb-6">Check your inbox for a password reset link.</p>
          <button
            onClick={() => navigate("/auth")}
            className="w-full py-3 rounded-lg text-white font-semibold bg-blue-600 hover:bg-blue-500"
          >
            Back to Login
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
          <h2 className="text-2xl font-bold text-white mb-2">Forgot Password?</h2>
          <p className="text-sm text-slate-400">Enter your email to receive a reset link.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="Email Address"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className={loading ? "w-full py-3 rounded-lg text-white font-semibold opacity-70 cursor-not-allowed bg-blue-600" : "w-full py-3 rounded-lg text-white font-semibold bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30"}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
        <p className="text-center text-sm mt-6 text-slate-400">
          Remember your password? <button onClick={() => navigate("/auth")} className="text-blue-400 font-semibold hover:text-blue-300">Sign in</button>
        </p>
      </div>
    </div>
  );
}