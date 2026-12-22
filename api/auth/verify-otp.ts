import { handleVerifyOtp } from "../../src/lib/server-utils";

function setCorsHeaders(res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, Accept");
}

export default async function handler(req: any, res: any) {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed. Use POST." });
  }

  try {
    let body = req.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch (e) {
        // use raw body
      }
    }

    const { email, otp } = body || {};
    if (!email || !otp) {
      return res.status(400).json({ error: "Email và mã OTP là bắt buộc." });
    }

    const result = await handleVerifyOtp(email, otp);
    return res.status(result.status).json(result.data);
  } catch (error: any) {
    console.error("[API verify-otp error]:", error);
    return res.status(500).json({
      error: error?.message || "Internal Server Error",
      timestamp: new Date().toISOString()
    });
  }
}
