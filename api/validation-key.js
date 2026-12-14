// Serves the correct Pi Network validation key based on the requesting domain.
// Mainnet (vestalogix.vercel.app)  -> mainnet key
// Testnet (vestalogix-test.vercel.app) -> testnet key
// Never overwrites mainnet; testnet and mainnet use different keys.

const MAINNET_KEY = "cddfc27818b6a187e2b700c10d5a74fc733fb21ceb5fbe6916f27c681a5ac3d9a93988bd75f59320a0adda23da11cfb95eb53c5a893849c503175cfdb6fa409d";

const TESTNET_KEY = "c864f2d4752a3c216c2452932e5b132bbc657191e9f399308915d4d7df34f5392d2a06eeedefd5469088e01014a6a787524e921ddfc2860ac67acfff9a4a7bae";

export default function handler(req, res) {
  const host = (req.headers.host || "").toLowerCase();
  const isTestnet = host.includes("vestalogix-test.vercel.app");
  const key = isTestnet ? TESTNET_KEY : MAINNET_KEY;

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/plain");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Origin", "*");
  // EXACTLY one line, no extra spaces
  res.end(key + "\n");
}
