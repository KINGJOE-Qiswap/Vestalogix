import { useEffect, useState } from "react";

const SDK_TIMEOUT_MS = 15000;
let initPromise = null;

// Pi Browser detection (Chrome/desktop must NOT see the Pi button or call Pi SDK)
export function isPiBrowser() {
  if (typeof window === "undefined") return false;
  const ua = window.navigator && window.navigator.userAgent ? window.navigator.userAgent : "";
  return !!window.Pi || ua.includes("PiBrowser");
}

// Mainnet = sandbox:false, Testnet = sandbox:true
export function getPiSandbox() {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname || "";
  if (host.includes("vestalogix-test.vercel.app")) return true;
  return false;
}

function waitForPiSdk() {
  return new Promise((resolve, reject) => {
    if (window.Pi) return resolve(window.Pi);
    const started = Date.now();
    const timer = setInterval(() => {
      if (window.Pi) {
        clearInterval(timer);
        resolve(window.Pi);
      } else if (Date.now() - started > SDK_TIMEOUT_MS) {
        clearInterval(timer);
        reject(new Error("Pi SDK failed to load"));
      }
    }, 100);
  });
}

// Initialize Pi SDK once. Domain-aware sandbox. Must fully resolve before Pi.authenticate().
export async function initPiSdk() {
  if (!isPiBrowser()) {
    throw new Error("Pi SDK only available in Pi Browser");
  }
  if (!initPromise) {
    initPromise = waitForPiSdk()
      .then(async (Pi) => {
        await Pi.init({ version: "2.0", sandbox: getPiSandbox() });
        return Pi;
      })
      .catch((error) => {
        initPromise = null;
        throw error;
      });
  }
  return initPromise;
}

export function usePiSdk() {
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isPiBrowser()) {
      setStatus("idle");
      setError(null);
      return;
    }
    let cancelled = false;
    initPiSdk()
      .then(() => { if (!cancelled) setStatus("ready"); })
      .catch((err) => { if (!cancelled) { setError(err.message); setStatus("error"); } });
    return () => { cancelled = true; };
  }, []);

  return { ready: status === "ready", status, error, isPiBrowser: isPiBrowser() };
}
