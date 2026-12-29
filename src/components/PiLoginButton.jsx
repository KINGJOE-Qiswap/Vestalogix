import { useState, useEffect } from "react";
import { initPiSdk, usePiSdk, isPiBrowser } from "../lib/usePiSdk";

function onIncompletePaymentFound(payment) {
  if (payment?.identifier && window?.Pi?.cancelPayment) {
    window.Pi.cancelPayment(payment.identifier).catch(() => {});
  }
}

export const PI_TOKEN_STORAGE_KEY = "pi_accessToken";

export function sendTokenToParent(accessToken, user) {
  if (!accessToken) return;
  const PI_PARENT_ORIGIN = "https://app.minepi.com";
  window.parent.postMessage(
    {
      type: "PI_AUTH_SUCCESS",
      accessToken,
      token: accessToken,
      uid: user?.uid,
      username: user?.username,
    },
    PI_PARENT_ORIGIN,
  );
  window.parent.postMessage(accessToken, PI_PARENT_ORIGIN);
  window.parent.postMessage({ piAccessToken: accessToken, accessToken }, PI_PARENT_ORIGIN);
}

function PiLoginButton({ onLogin }) {
  const piBrowser = isPiBrowser();
  const { ready, status, error: sdkError } = usePiSdk();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  // Chrome / desktop: do NOT render Pi button, do NOT call Pi.init() or Pi.authenticate()
  if (!piBrowser) {
    return null;
  }

  async function handleClick() {
    setLoading(true);
    setError(null);
    try {
      // NEVER call Pi.authenticate() until Pi.init() has resolved
      let Pi;
      try {
        Pi = await initPiSdk();
      } catch (initErr) {
        setError("Pi SDK failed to init - check Mainnet domain validation");
        return;
      }

      const result = await Pi.authenticate(["username", "payments"], onIncompletePaymentFound);
      console.log("Pi.authenticate result:", result);
      const accessToken = result.accessToken;

      const response = await fetch("/api/pi/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken, user: result.user }),
      });
      const data = await response.json().catch(() => ({}));

      localStorage.setItem(PI_TOKEN_STORAGE_KEY, accessToken);
      sendTokenToParent(accessToken, result.user);
      console.log("Pi login success, token sent to App Studio parent", accessToken);

      if (!response.ok) throw new Error(data.error || "Verification failed");

      setUser(data.user);
      onLogin?.(data.user);
    } catch (err) {
      console.error("Pi login failed:", err);
      setError(err.message || "Pi login failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // no-op
  }, []);

  if (user) {
    return (
      <p className="text-center text-sm text-green-700 bg-green-50 rounded-lg py-2" role="status">
        Signed in with Pi as <span className="font-semibold">@{user.username}</span>
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={!ready || loading}
        className="w-full bg-purple-700 text-white py-2 rounded-lg font-semibold hover:bg-purple-800 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? "Signing in..." : status === "loading" ? "Loading Pi SDK..." : "Sign in with Pi"}
      </button>
      {(error || sdkError) && (
        <p className="text-center text-sm text-red-600" role="alert">
          {error || sdkError}
        </p>
      )}
    </div>
  );
}

export default PiLoginButton;
