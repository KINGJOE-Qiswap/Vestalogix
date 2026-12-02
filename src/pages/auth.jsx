import { useEffect, useState } from "react";

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    // Load Pi SDK
    if (!document.getElementById("pi-sdk")) {
      const script = document.createElement("script");
      script.id = "pi-sdk";
      script.src = "https://sdk.minepi.com/pi-sdk.js";
      script.onload = () => {
        if (window.Pi) {
          window.Pi.init({ version: "2.0", sandbox: false });
        }
      };
      document.head.appendChild(script);
    } else {
      if (window.Pi) window.Pi.init({ version: "2.0", sandbox: false });
    }

    const token = localStorage.getItem("pi_token");
    if (token) {
      window.location.href = '/dashboard';
    }
  }, []);

  const handleEmailLogin = (e) => {
    e.preventDefault();
    localStorage.setItem("pi_token", 'email-logged-in');
    window.location.href = '/dashboard';
  };

  const handlePiLogin = async () => {
    setMsg("");
    setLoading(true);
    try {
      if (!window.Pi) {
        setMsg("Pi SDK not loaded. Please open this in Pi Browser and try again.");
        setLoading(false);
        return;
      }
      // Must be inside Pi Browser
      const auth = await window.Pi.authenticate(['username', 'payments'], (payment) => {
        console.log("Incomplete payment:", payment);
      });
      console.log("Pi auth:", auth);
      localStorage.setItem("pi_token", auth.accessToken);
      localStorage.setItem("pi_username", auth.user.username);
      localStorage.setItem("pi_uid", auth.user.uid);
      window.location.href = '/dashboard';
    } catch (err) {
      console.error(err);
      setMsg("Pi Login failed: " + (err.message || "Please try again in Pi Browser"));
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome Back</h1>
          <p className="text-gray-600 mt-2">Sign in to your Vestalogix account</p>
        </div>

        {msg && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm text-center">{msg}</div>}

        <form className="space-y-4" onSubmit={handleEmailLogin}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" placeholder="you@example.com" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" placeholder="••••••••" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none" required />
          </div>
          <button type="submit" className="w-full bg-violet-600 text-white py-3 rounded-lg font-semibold hover:bg-violet-700 transition">
            {isLogin ? "Sign In" : "Create Account"}
          </button>
        </form>

        <div className="mt-6">
          <div className="relative"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300"></div></div><div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500">Or continue with</span></div></div>
          <div className="mt-6">
            <button onClick={handlePiLogin} disabled={loading} className="w-full bg-yellow-400 text-black py-3 rounded-lg font-semibold hover:bg-yellow-500 transition disabled:opacity-50">
              {loading ? "Connecting to Pi..." : "Continue with Pi Network"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Auth;
