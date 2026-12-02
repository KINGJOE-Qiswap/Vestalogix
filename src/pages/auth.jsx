import { useState } from "react";

export default function Auth() {
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEmail = (e) => {
    e.preventDefault();
    localStorage.setItem("pi_token", "email-logged-in");
    window.location.href = "/shipper";
  };

  const handlePiLogin = async () => {
    setMsg("Connecting to Pi... please wait");
    setLoading(true);
    try {
      // 1. Use Pi already inside Pi Browser - DO NOT load external script
      if (!window.Pi) {
        setMsg("Please open this site inside Pi Browser, not Chrome. Pi is not found here.");
        setLoading(false);
        return;
      }
      // 2. Init only once, safely
      try { window.Pi.init({ version: "2.0", sandbox: false }); } catch (e) {}

      // 3. Authenticate - with proper incomplete payment handler
      const onIncompletePaymentFound = (payment) => { console.log("Incomplete payment", payment); };
      const auth = await window.Pi.authenticate(["username"], onIncompletePaymentFound);

      if (!auth || !auth.user) throw new Error("Pi did not return a user. Try again.");

      localStorage.setItem("pi_token", auth.accessToken || "pi-logged-in");
      localStorage.setItem("pi_username", auth.user.username || "Pi User");
      localStorage.setItem("pi_uid", auth.user.uid || "");

      // 4. Go to a REAL page that exists in your App.jsx
      setMsg("Welcome " + (auth.user.username || "") + "! Opening app...");
      setTimeout(() => { window.location.href = "/shipper"; }, 800);
    } catch (err) {
      console.log(err);
      setMsg("Pi Login did not complete: " + (err?.message || "Try again inside Pi Browser"));
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f9fafb", padding: "16px", fontFamily: "sans-serif" }}>
      <div style={{ width: "100%", maxWidth: "420px", background: "white", borderRadius: "16px", padding: "32px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
        <h1 style={{ textAlign: "center", fontSize: "28px", margin: 0 }}>Welcome Back</h1>
        <p style={{ textAlign: "center", color: "#6b7280" }}>Sign in to your Vestalogix account</p>
        {msg && <div style={{ background: "#fffbeb", color: "#92400e", padding: "12px", borderRadius: "8px", fontSize: "14px", textAlign: "center", margin: "16px 0" }}>{msg}</div>}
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
