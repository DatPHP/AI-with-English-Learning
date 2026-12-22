import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// In-memory fallback cache for verification codes (ensures OTP works even if Firestore Admin is unconfigured)
export interface VerificationRecord {
  otp: string;
  expiresAt: number;
  email: string;
}

export const memoryOtpStore = new Map<string, VerificationRecord>();

// Clean up expired OTPs periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of memoryOtpStore.entries()) {
    if (value.expiresAt < now) {
      memoryOtpStore.delete(key);
    }
  }
}, 60 * 1000);

export function getFirebaseAdmin() {
  let db: any = null;
  let auth: any = null;
  let error: string | null = null;
  let isConfigured = false;

  try {
    let saKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY || process.env.FIREBASE_SERVICE_ACCOUNT;
    
    if (!saKey) {
      throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY is missing from environment variables.");
    }

    saKey = saKey.trim();

    // Check if user accidentally pasted service account email instead of JSON
    if (saKey.includes("@") && !saKey.startsWith("{") && !saKey.startsWith("ey")) {
      throw new Error(
        `FIREBASE_SERVICE_ACCOUNT_KEY is currently set to an email address (${saKey.substring(0, 30)}...) instead of the full JSON key. Please generate a new private key JSON from Firebase Console -> Project Settings -> Service Accounts.`
      );
    }

    // Handle base64 encoded JSON
    if (saKey.startsWith("ey")) {
      try {
        const decoded = Buffer.from(saKey, "base64").toString("utf-8");
        if (decoded.trim().startsWith("{")) {
          saKey = decoded.trim();
        }
      } catch (err) {
        // Not valid base64, continue with original
      }
    }

    // Clean outer quotes if present (common when pasting into Vercel dashboard)
    if ((saKey.startsWith("'") && saKey.endsWith("'")) || (saKey.startsWith('"') && saKey.endsWith('"'))) {
      saKey = saKey.substring(1, saKey.length - 1).trim();
    }

    let serviceAccount: any;
    try {
      serviceAccount = JSON.parse(saKey);
    } catch (parseErr: any) {
      throw new Error(`JSON Parse Error for FIREBASE_SERVICE_ACCOUNT_KEY: ${parseErr.message}. Make sure to paste the raw JSON content.`);
    }

    // Fix private_key newlines
    if (serviceAccount.private_key) {
      serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");
    }

    // Initialize or reuse Firebase Admin app
    const appName = "engmaster-admin";
    let app: admin.app.App;

    const existingApp = admin.apps.find((a) => a?.name === appName || a?.name === "[DEFAULT]");
    if (existingApp) {
      app = existingApp;
    } else {
      app = admin.initializeApp(
        {
          credential: admin.credential.cert(serviceAccount),
          projectId: serviceAccount.project_id || process.env.VITE_FIREBASE_PROJECT_ID
        },
        appName
      );
    }

    // Support custom database ID (e.g. ai-studio-4e8ed3d7-65b7-4ef3-b9ce-0c0041f92851)
    const databaseId = process.env.VITE_FIREBASE_DATABASE_ID || process.env.FIREBASE_DATABASE_ID;
    if (databaseId && databaseId !== "(default)") {
      db = getFirestore(app, databaseId);
    } else {
      db = getFirestore(app);
    }

    auth = getAuth(app);
    isConfigured = true;
  } catch (e: any) {
    error = e.message;
  }

  return { db, auth, error, isConfigured };
}

export function getNodemailer() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = parseInt(process.env.SMTP_PORT || "587", 10);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    tls: {
      rejectUnauthorized: false
    }
  });
}

/**
 * Shared OTP sending logic usable by both Express routes and Vercel Serverless Functions
 */
export async function handleSendOtp(email: string) {
  if (!email || !email.includes("@")) {
    return { status: 400, data: { error: "Địa chỉ email không hợp lệ." } };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const { db, error: fbError, isConfigured } = getFirebaseAdmin();

  // If Firebase Admin is configured, check if user exists in Firestore
  if (isConfigured && db) {
    try {
      const userDocs = await db.collection("users").where("email", "==", normalizedEmail).get();
      if (userDocs.empty) {
        return { status: 404, data: { error: "Email không tồn tại trong hệ thống." } };
      }
    } catch (dbErr: any) {
      console.warn("[AUTH] Firestore user lookup warning:", dbErr.message);
      // Continue to allow fallback OTP in case of permission issues
    }
  }

  // Generate 4-digit numeric OTP
  const otp = Math.floor(1000 + Math.random() * 9000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  // 1. Always store in in-memory fallback store
  memoryOtpStore.set(normalizedEmail, { otp, expiresAt, email: normalizedEmail });

  // 2. Also store in Firestore if available
  if (isConfigured && db) {
    try {
      await db.collection("verificationCodes").doc(normalizedEmail).set({
        otp,
        expiresAt,
        email: normalizedEmail,
        updatedAt: new Date().toISOString()
      });
    } catch (saveErr: any) {
      console.warn("[AUTH] Failed to save OTP to Firestore, using memory fallback:", saveErr.message);
    }
  }

  // 3. Attempt email sending via SMTP if configured
  const transporter = getNodemailer();
  if (transporter && process.env.SMTP_USER) {
    try {
      const mailOptions = {
        from: `"EngMaster AI" <${process.env.SMTP_USER}>`,
        to: normalizedEmail,
        subject: "Mã xác thực đặt lại mật khẩu - EngMaster AI",
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;">
            <div style="text-align: center; margin-bottom: 24px;">
              <h1 style="color: #4f46e5; margin: 0; font-size: 24px; font-weight: 800;">EngMaster AI</h1>
              <p style="color: #64748b; font-size: 14px; margin-top: 4px;">Khôi phục mật khẩu tài khoản</p>
            </div>
            <p style="color: #334155; font-size: 15px; line-height: 1.5;">Xin chào,</p>
            <p style="color: #334155; font-size: 15px; line-height: 1.5;">Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản liên kết với địa chỉ <strong>${normalizedEmail}</strong>. Vui lòng sử dụng mã xác thực dưới đây:</p>
            <div style="background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); padding: 24px; border-radius: 12px; text-align: center; margin: 24px 0; border: 1px dashed #cbd5e1;">
              <span style="font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #4f46e5; font-family: monospace;">${otp}</span>
            </div>
            <p style="font-size: 13px; color: #64748b; line-height: 1.5;">⏱️ Mã này có hiệu lực trong <strong>10 phút</strong>. Vì lý do bảo mật, tuyệt đối không chia sẻ mã này cho bất kỳ ai.</p>
            <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 24px 0;" />
            <p style="font-size: 12px; color: #94a3b8; text-align: center; margin: 0;">Nếu bạn không gửi yêu cầu này, vui lòng bỏ qua email.</p>
          </div>
        `
      };
      await transporter.sendMail(mailOptions);
      return {
        status: 200,
        data: {
          success: true,
          message: "Mã OTP đã được gửi đến email của bạn thành công!"
        }
      };
    } catch (smtpErr: any) {
      console.error("[AUTH] SMTP sendMail error:", smtpErr.message);
      // Fallback with dev OTP so user is not completely blocked
      return {
        status: 200,
        data: {
          success: true,
          message: "Không thể kết nối máy chủ gửi mail SMTP. Mã OTP hiển thị chế độ dự phòng bên dưới:",
          dev: true,
          otp,
          smtpWarning: smtpErr.message
        }
      };
    }
  }

  // Dev / Testing mode without SMTP
  console.log(`[DEV MODE] Generated OTP for ${normalizedEmail} is: ${otp}`);
  return {
    status: 200,
    data: {
      success: true,
      message: "Mã OTP (Chế độ Dev/Kiểm thử):",
      dev: true,
      otp,
      note: "Để gửi email thực tế đến hòm thư, vui lòng cấu hình SMTP_USER và SMTP_PASS."
    }
  };
}

/**
 * Shared OTP verification logic
 */
export async function handleVerifyOtp(email: string, otp: string) {
  if (!email || !otp) {
    return { status: 400, data: { error: "Email và mã OTP là bắt buộc." } };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const trimmedOtp = otp.trim();

  // 1. Check in-memory store
  const memoryRecord = memoryOtpStore.get(normalizedEmail);
  if (memoryRecord) {
    if (Date.now() > memoryRecord.expiresAt) {
      memoryOtpStore.delete(normalizedEmail);
      return { status: 400, data: { error: "Mã xác thực đã hết hạn. Vui lòng lấy mã mới." } };
    }
    if (memoryRecord.otp === trimmedOtp) {
      return { status: 200, data: { success: true, message: "Mã xác thực hợp lệ." } };
    }
  }

  // 2. Check Firestore
  const { db, isConfigured } = getFirebaseAdmin();
  if (isConfigured && db) {
    try {
      const doc = await db.collection("verificationCodes").doc(normalizedEmail).get();
      if (doc.exists) {
        const data = doc.data();
        if (data?.expiresAt && Date.now() > data.expiresAt) {
          return { status: 400, data: { error: "Mã xác thực đã hết hạn. Vui lòng lấy mã mới." } };
        }
        if (data?.otp === trimmedOtp) {
          return { status: 200, data: { success: true, message: "Mã xác thực hợp lệ." } };
        }
      }
    } catch (err: any) {
      console.warn("[AUTH] Error checking Firestore OTP:", err.message);
    }
  }

  return { status: 400, data: { error: "Mã xác thực không chính xác hoặc đã hết hạn." } };
}

/**
 * Shared Password Reset logic
 */
export async function handleResetPassword(email: string, otp: string, newPassword: string) {
  if (!email || !otp || !newPassword) {
    return { status: 400, data: { error: "Thiếu thông tin đặt lại mật khẩu." } };
  }

  if (newPassword.length < 6) {
    return { status: 400, data: { error: "Mật khẩu mới phải có ít nhất 6 ký tự." } };
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Verify OTP first
  const verifyResult = await handleVerifyOtp(normalizedEmail, otp);
  if (verifyResult.status !== 200) {
    return verifyResult;
  }

  const { auth, db, isConfigured, error: fbError } = getFirebaseAdmin();

  if (!isConfigured || !auth) {
    return {
      status: 501,
      data: {
        error: "Máy chủ chưa được cấp quyền quản trị (FIREBASE_SERVICE_ACCOUNT_KEY) để đổi mật khẩu trực tiếp qua Admin API.",
        details: fbError,
        hint: "Vui lòng sử dụng tính năng 'Gửi link đặt lại mật khẩu qua email' (Firebase Auth) hoặc cấu hình Service Account JSON hợp lệ trên Vercel."
      }
    };
  }

  try {
    const userRecord = await auth.getUserByEmail(normalizedEmail);
    await auth.updateUser(userRecord.uid, { password: newPassword });

    // Clean up used OTP
    memoryOtpStore.delete(normalizedEmail);
    if (db) {
      try {
        await db.collection("verificationCodes").doc(normalizedEmail).delete();
      } catch (e) {
        // ignore delete failure
      }
    }

    return {
      status: 200,
      data: {
        success: true,
        message: "Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay bằng mật khẩu mới."
      }
    };
  } catch (err: any) {
    console.error("[AUTH] Failed to update password:", err.message);
    return { status: 500, data: { error: err.message || "Không thể cập nhật mật khẩu." } };
  }
}
