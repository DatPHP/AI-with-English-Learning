/**
 * Automated Test Suite for Auth & OTP Endpoints
 */

async function runTestSuite() {
  const baseUrl = "http://localhost:3000";
  const testEmail = "nguyenvandat170296@gmail.com";
  console.log("==================================================");
  console.log("🚀 STARTING AUTH & OTP ENDPOINT TEST SUITE");
  console.log("==================================================");

  // 1. Test Health Endpoint
  console.log("\n[Test 1] Checking API Health...");
  try {
    const res = await fetch(`${baseUrl}/api/health`);
    const health = await res.json();
    console.log("Status:", res.status);
    console.log("Health payload:", health);
    if (res.ok && health.status === "ok") {
      console.log("✅ Health check passed!");
    } else {
      console.error("❌ Health check failed!");
    }
  } catch (e: any) {
    console.error("💥 Health check connection error:", e.message);
  }

  // 2. Test Send OTP
  console.log(`\n[Test 2] Requesting OTP for ${testEmail}...`);
  let receivedOtp: string | null = null;
  try {
    const res = await fetch(`${baseUrl}/api/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testEmail })
    });
    const data = await res.json();
    console.log("Status:", res.status);
    console.log("Response:", data);

    if (res.ok && data.success) {
      console.log("✅ OTP requested successfully!");
      if (data.otp) {
        receivedOtp = data.otp;
        console.log(`🔑 Captured OTP for subsequent tests: ${receivedOtp}`);
      }
    } else {
      console.error("❌ Failed to request OTP:", data.error);
    }
  } catch (e: any) {
    console.error("💥 Send OTP connection error:", e.message);
  }

  // 3. Test Verify OTP with Wrong Code
  console.log("\n[Test 3] Verifying with WRONG OTP (0000)...");
  try {
    const res = await fetch(`${baseUrl}/api/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testEmail, otp: "0000" })
    });
    const data = await res.json();
    console.log("Status:", res.status);
    if (res.status === 400) {
      console.log("✅ Correctly rejected invalid OTP:", data.error);
    } else {
      console.error("❌ Expected 400 Bad Request, got:", res.status, data);
    }
  } catch (e: any) {
    console.error("💥 Verify wrong OTP error:", e.message);
  }

  // 4. Test Verify OTP with Correct Code (if captured)
  if (receivedOtp) {
    console.log(`\n[Test 4] Verifying with CORRECT OTP (${receivedOtp})...`);
    try {
      const res = await fetch(`${baseUrl}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: testEmail, otp: receivedOtp })
      });
      const data = await res.json();
      console.log("Status:", res.status);
      console.log("Response:", data);
      if (res.ok && data.success) {
        console.log("✅ Correct OTP accepted successfully!");
      } else {
        console.error("❌ Failed to verify correct OTP:", data.error);
      }
    } catch (e: any) {
      console.error("💥 Verify correct OTP error:", e.message);
    }

    // 5. Test Reset Password
    console.log(`\n[Test 5] Testing Reset Password with OTP (${receivedOtp})...`);
    try {
      const res = await fetch(`${baseUrl}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: testEmail,
          otp: receivedOtp,
          newPassword: "TestPassword123!"
        })
      });
      const data = await res.json();
      console.log("Status:", res.status);
      console.log("Response:", data);
      if (res.ok) {
        console.log("✅ Password reset succeeded via Admin API!");
      } else if (res.status === 501) {
        console.log("ℹ️ Server returned expected 501 (Service Account requires Private Key JSON, fallback to Firebase client link provided).");
      } else {
        console.log("Response note:", data.error);
      }
    } catch (e: any) {
      console.error("💥 Reset password test error:", e.message);
    }
  }

  console.log("\n==================================================");
  console.log("🏁 TEST SUITE COMPLETED");
  console.log("==================================================");
}

runTestSuite();
