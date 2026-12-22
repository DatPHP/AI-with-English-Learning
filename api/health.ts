import { getFirebaseAdmin } from "../src/lib/server-utils";

function setCorsHeaders(res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

export default function handler(req: any, res: any) {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { isConfigured, error } = getFirebaseAdmin();
  return res.status(200).json({
    status: "ok",
    environment: process.env.NODE_ENV || "development",
    firebaseAdmin: isConfigured ? "configured" : "fallback_mode",
    firebaseError: error || null,
    smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
    timestamp: new Date().toISOString()
  });
}
