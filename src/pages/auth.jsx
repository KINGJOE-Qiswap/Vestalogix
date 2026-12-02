import { useState } from "react";

export default function Auth() {
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEmail = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem("pi_token", "email-logged-in");
      window.location.href = "/dashboard";
    } catch (err) { setMsg("Login failed, try again"); }
  };

  const handlePiLogin = async () => {
    setMsg("");
    setLoading(true);
    try {
      if (!window.Pi) {
        await new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "https://sdk.minepi.com/pi-sdk.js";
          s.onload = resolve;
          s.onerror = reject;
          document.head.appendChild(s);
        });
      }
      if (!window.Pi) throw new Error("Pi not available. Open in Pi Browser.");
      try { window.Pi.init({ version: "2.0", sandbox: false }); } catch (e) { console.log("Pi init:", e); }
      const auth = await window.Pi.authenticate(["username", "payments"], () => {});
      localStorage.setItem("pi_token", auth.accessToken);
      localStorage.setItem("pi_username", auth.user.username);
      localStorage.setItem("pi_uid", auth.user.uid);
      window.location.href = "/dashboard";
    } catch (err) {
      console.log(err);
      setMsg("Pi Login failed: " + (err?.message || "Open in Pi Browser and try again"));
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f9fafb", padding: "16px", fontFamily: "sans-serif" }}>
      <div style={{ width: "100%", maxWidth: "420px", background: "white", borderRadius: "16px", padding: "32px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
        <h1 style={{ textAlign: "center", fontSize: "28px", margin: 0 }}>Welcome Back</h1>
        <p style={{ textAlign: "center", color: "#6b7280" }}>Sign in to your Vestalogix account</p>
        {msg && <div style={{ background: "#fef2f2", color: "#b91c1c", padding: "12px", borderRadius: "8px", fontSize: "14px", textAlign: "center", margin: "16px 0" }}>{msg}</div>}
        <form onSubmit={handleEmail} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <input type="email" required placeholder="you@example.com" style={{ padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px" }} />
          <input type="password" required placeholder="••••••••" style={{ padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px" }} />
          <button type="submit" style={{ background: "#7c3aed", color: "white", padding: "14px", borderRadius: "8px", border: "none", fontWeight: "bold", cursor: "pointer" }}>Sign In</button>
        </form>
        <p style={{ textAlign: "center", color: "#9ca3af", fontSize: "14px", margin: "20px 0 12px" }}>Or continue with</p>
        <button onClick={handlePiLogin} disabled={loading} style={{ width: "100%", background: "#facc15", color: "black", padding: "14px", borderRadius: "8px", border: "none", fontWeight: "bold", cursor: "pointer" }}>
          {loading ? "Connecting to Pi..." : "Continue with Pi Network"}
        </button>
        <p style={{ textAlign: "center", marginTop: "16px" }}><a href="/" style={{ color: "#7c3aed" }}>← Back to Home</a></p>
      </div>
    </div>
  );
}
