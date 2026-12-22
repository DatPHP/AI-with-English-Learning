import express from "express";
import { getFirebaseAdmin, handleSendOtp, handleVerifyOtp, handleResetPassword } from "../src/lib/server-utils";
import { elevenLabsService } from "../src/services/elevenLabsService";

const app = express();
app.use(express.json());

// Universal CORS Middleware
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, Accept");
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  next();
});

// Health Check (Supports both /api/health and /health)
const healthHandler = (req: express.Request, res: express.Response) => {
  const { isConfigured, error } = getFirebaseAdmin();
  res.json({
    status: "ok",
    environment: process.env.NODE_ENV || "development",
    firebaseAdmin: isConfigured ? "configured" : "fallback_mode",
    firebaseError: error || null,
    smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
    timestamp: new Date().toISOString()
  });
};
app.get("/api/health", healthHandler);
app.get("/health", healthHandler);

// Send OTP
const sendOtpHandler = async (req: express.Request, res: express.Response) => {
  try {
    const { email } = req.body || {};
    if (!email) {
      return res.status(400).json({ error: "Email là bắt buộc." });
    }
    const result = await handleSendOtp(email);
    res.status(result.status).json(result.data);
  } catch (err: any) {
    console.error("[API send-otp error]:", err);
    res.status(500).json({ error: err.message || "Internal Server Error" });
  }
};
app.post("/api/auth/send-otp", sendOtpHandler);
app.post("/auth/send-otp", sendOtpHandler);
app.post("/send-otp", sendOtpHandler);

// Verify OTP
const verifyOtpHandler = async (req: express.Request, res: express.Response) => {
  try {
    const { email, otp } = req.body || {};
    if (!email || !otp) {
      return res.status(400).json({ error: "Email và mã OTP là bắt buộc." });
    }
    const result = await handleVerifyOtp(email, otp);
    res.status(result.status).json(result.data);
  } catch (err: any) {
    console.error("[API verify-otp error]:", err);
    res.status(500).json({ error: err.message || "Internal Server Error" });
  }
};
app.post("/api/auth/verify-otp", verifyOtpHandler);
app.post("/auth/verify-otp", verifyOtpHandler);
app.post("/verify-otp", verifyOtpHandler);

// Reset Password
const resetPasswordHandler = async (req: express.Request, res: express.Response) => {
  try {
    const { email, otp, newPassword } = req.body || {};
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ error: "Email, mã OTP và mật khẩu mới là bắt buộc." });
    }
    const result = await handleResetPassword(email, otp, newPassword);
    res.status(result.status).json(result.data);
  } catch (err: any) {
    console.error("[API reset-password error]:", err);
    res.status(500).json({ error: err.message || "Internal Server Error" });
  }
};
app.post("/api/auth/reset-password", resetPasswordHandler);
app.post("/auth/reset-password", resetPasswordHandler);
app.post("/reset-password", resetPasswordHandler);

// TTS
const ttsHandler = async (req: express.Request, res: express.Response) => {
  const { text, voiceId } = req.body || {};
  if (!text) return res.status(400).json({ error: "Text is required" });

  try {
    const audioStream = await elevenLabsService.textToSpeech(text, voiceId);
    res.setHeader("Content-Type", "audio/mpeg");

    if (audioStream instanceof Buffer) {
      res.send(audioStream);
    } else {
      const chunks = [];
      for await (const chunk of audioStream as any) {
        chunks.push(chunk);
      }
      const buffer = Buffer.concat(chunks);
      res.send(buffer);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
app.post("/api/tts", ttsHandler);
app.post("/tts", ttsHandler);

// Catch-all 404 for API
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl || req.url}` });
});

export default app;
