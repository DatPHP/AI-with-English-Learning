import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { getFirebaseAdmin, handleSendOtp, handleVerifyOtp, handleResetPassword } from "./src/lib/server-utils";
import { elevenLabsService } from "./src/services/elevenLabsService";
import {
  analyzeJapaneseInput,
  runGrammarReviewAgent,
  runMemoryLinkingAgent,
} from "./src/lib/japanese-server-agents";

const app = express();
app.use(express.json());
const PORT = 3000;

// Universal CORS
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, Accept");
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  next();
});

// Health Check
app.get("/api/health", (req, res) => {
  const { isConfigured, error } = getFirebaseAdmin();
  res.json({
    status: "ok",
    environment: process.env.NODE_ENV || "development",
    firebaseAdmin: isConfigured ? "configured" : "fallback_mode",
    firebaseError: error || null,
    smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.post("/api/auth/send-otp", async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: "Email là bắt buộc." });
    const result = await handleSendOtp(email);
    res.status(result.status).json(result.data);
  } catch (err: any) {
    console.error("[DEV SERVER send-otp error]:", err);
    res.status(500).json({ error: err.message || "Internal Server Error" });
  }
});

app.post("/api/auth/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body || {};
    if (!email || !otp) return res.status(400).json({ error: "Email và mã OTP là bắt buộc." });
    const result = await handleVerifyOtp(email, otp);
    res.status(result.status).json(result.data);
  } catch (err: any) {
    console.error("[DEV SERVER verify-otp error]:", err);
    res.status(500).json({ error: err.message || "Internal Server Error" });
  }
});

app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body || {};
    if (!email || !otp || !newPassword) return res.status(400).json({ error: "Email, mã OTP và mật khẩu mới là bắt buộc." });
    const result = await handleResetPassword(email, otp, newPassword);
    res.status(result.status).json(result.data);
  } catch (err: any) {
    console.error("[DEV SERVER reset-password error]:", err);
    res.status(500).json({ error: err.message || "Internal Server Error" });
  }
});

app.post("/api/tts", async (req, res) => {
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
});

// Isolated Japanese Learning AI Agent Routes (free-tier gemini-helium)
app.get("/api/japanese/health", (_req, res) => {
  res.json({
    status: "ok",
    module: "japanese-n5-n2",
    model: "gemini-helium",
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

app.post("/api/japanese/analyze", async (req, res) => {
  try {
    const { text, preferredLevel } = req.body || {};
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Vui lòng nhập từ vựng tiếng Nhật cần phân tích." });
    }
    const result = await analyzeJapaneseInput(text, preferredLevel || "N4");
    res.status(200).json(result);
  } catch (err: any) {
    console.error("[DEV SERVER japanese/analyze error]:", err);
    res.status(500).json({ error: err?.message || "Không thể phân tích từ vựng lúc này." });
  }
});

app.post("/api/japanese/memory-agent", async (req, res) => {
  try {
    const { targetWord, existingVocab, weakWords } = req.body || {};
    if (!targetWord || !targetWord.word) {
      return res.status(400).json({ error: "Thiếu targetWord hợp lệ." });
    }
    const result = await runMemoryLinkingAgent({
      targetWord,
      existingVocab: Array.isArray(existingVocab) ? existingVocab : [],
      weakWords: Array.isArray(weakWords) ? weakWords : [],
    });
    res.status(200).json(result);
  } catch (err: any) {
    console.error("[DEV SERVER japanese/memory-agent error]:", err);
    res.status(500).json({ error: err?.message || "Không thể chạy Agent liên kết từ vựng." });
  }
});

app.post("/api/japanese/grammar-agent", async (req, res) => {
  try {
    const { mode, sentence, grammarPattern, jlptLevel, recentMistakes } = req.body || {};
    if (mode !== "drill" && (!sentence || typeof sentence !== "string" || !sentence.trim())) {
      return res.status(400).json({ error: "Vui lòng nhập câu tiếng Nhật cần review ngữ pháp." });
    }
    const result = await runGrammarReviewAgent({
      mode: mode === "drill" ? "drill" : "review",
      sentence,
      grammarPattern,
      jlptLevel,
      recentMistakes: Array.isArray(recentMistakes) ? recentMistakes : [],
    });
    res.status(200).json(result);
  } catch (err: any) {
    console.error("[DEV SERVER japanese/grammar-agent error]:", err);
    res.status(500).json({ error: err?.message || "Không thể chạy Agent review ngữ pháp." });
  }
});

// Vite middleware for development
if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*all", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
