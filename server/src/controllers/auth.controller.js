import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { UserModel } from "../models/User.model.js";
import { OtpService } from "../models/Otp.model.js";
import { sendOtpEmailViaResend } from "../services/resend.service.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function isRegistrationAllowed(cleanEmail) {
  if (process.env.ALLOW_OPEN_REGISTRATION === "true") return true;
  const allowList = (process.env.ALLOWED_ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (allowList.includes(cleanEmail)) return true;
  const adminCount = await UserModel.countAdmins();
  return adminCount === 0;
}

/**
 * Step 1: Send a cryptographically secure 6-digit OTP to user's email via Resend
 */
export async function sendRegistrationOtp(req, res, next) {
  try {
    let rawEmail = req.body.email || req.body.userEmail || req.body.to || "";
    let rawName = req.body.name || req.body.fullName || req.body.userName || "";

    // Self-healing check if email and name were accidentally passed swapped
    if (
      typeof rawName === "string" &&
      rawName.includes("@") &&
      !String(rawEmail).includes("@")
    ) {
      const temp = rawEmail;
      rawEmail = rawName;
      rawName = temp;
    }

    const xForwardedFor = req.headers["x-forwarded-for"];
    const forwardIp = Array.isArray(xForwardedFor)
      ? xForwardedFor[0]
      : typeof xForwardedFor === "string"
        ? xForwardedFor.split(",")[0]
        : null;
    const clientIp = String(
      req.ip || forwardIp?.trim() || req.socket?.remoteAddress || "127.0.0.1",
    );

    if (!rawEmail || !String(rawEmail).trim()) {
      return res.status(400).json({
        success: false,
        message: "Email address is required.",
      });
    }

    const cleanEmail = String(rawEmail).trim().toLowerCase();

    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    const cleanName = String(rawName || "").trim();
    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please provide your full name (minimum 2 characters).",
      });
    }

    // Check if registration is permitted
    if (!(await isRegistrationAllowed(cleanEmail))) {
      return res.status(403).json({
        success: false,
        message:
          "Admin registration is restricted. Please sign in with an existing administrator account.",
      });
    }

    // Check if account already exists
    const existingUser = await UserModel.findByEmail(cleanEmail);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          "An account with this email address already exists. Please sign in.",
      });
    }

    // Check rate limits and resend cooldown
    const rateCheck = await OtpService.checkRateLimits(cleanEmail, clientIp);
    if (!rateCheck.allowed) {
      return res.status(429).json({
        success: false,
        code: rateCheck.code,
        message: rateCheck.message,
        retryAfter: rateCheck.retryAfter || 60,
      });
    }

    // Generate secure 6-digit numeric OTP (100000 - 999999)
    const plainOtp = OtpService.generate6DigitOtp();

    // Persist hashed OTP in MongoDB under this exact recipient email
    await OtpService.createOtp(
      cleanEmail,
      cleanName,
      plainOtp,
      clientIp,
      "registration",
    );

    // Send the OTP via Resend API dynamically to the user's entered email
    let resendResult = null;
    let sandboxNotice = null;

    try {
      console.log(
        `[Resend OTP Dispatch] Dispatching 6-digit OTP to recipient: "${cleanEmail}" (from: "${config.resend.fromEmail}")`,
      );
      resendResult = await sendOtpEmailViaResend({
        to: cleanEmail,
        name: cleanName,
        otp: plainOtp,
        expiryMinutes: 10,
      });
      console.log(
        `[Resend OTP Dispatch] Successfully dispatched OTP to ${cleanEmail}. Resend message ID: ${resendResult.messageId}`,
      );
    } catch (resendErr) {
      console.warn(
        `[Resend OTP Dispatch Warning for ${cleanEmail}]:`,
        resendErr.message,
      );

      const isSandboxRestriction =
        resendErr.resendError?.statusCode === 403 &&
        (resendErr.message?.includes("only send testing emails") ||
          resendErr.message?.includes("domain"));

      if (config.nodeEnv === "development" && isSandboxRestriction) {
        console.warn(
          `[Resend Sandbox Notice] Resend test domain (${config.resend.fromEmail}) requires custom domain verification to deliver to external inboxes.`,
        );
        console.log(`====================================================`);
        console.log(
          `[DEV OTP CODE] Recipient: ${cleanEmail} | OTP: ${plainOtp}`,
        );
        console.log(`====================================================`);
        sandboxNotice = `Resend sandbox active: custom domain verification needed to deliver to external inboxes. In dev mode, check backend console for OTP: ${plainOtp}`;
      } else {
        // Invalidate the created OTP so the user can retry without getting locked out
        await OtpService.deleteOtp(cleanEmail);
        return res.status(502).json({
          success: false,
          message: `Failed to dispatch OTP via Resend (${resendErr.message}).`,
        });
      }
    }

    return res.json({
      success: true,
      message: sandboxNotice
        ? `Verification code generated for ${cleanEmail}. ${sandboxNotice}`
        : `A 6-digit verification code has been dispatched via Resend to ${cleanEmail}.`,
      email: cleanEmail,
      cooldownSeconds: 60,
      expiryMinutes: 10,
      ...(config.nodeEnv === "development" && sandboxNotice
        ? { devOtp: plainOtp }
        : {}),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Step 2: Verify the 6-digit OTP before allowing password creation
 */
export async function verifyRegistrationOtp(req, res, next) {
  try {
    const rawEmail = req.body.email || req.body.userEmail;
    const rawOtp = req.body.otp || req.body.code;

    if (!rawEmail || !rawOtp) {
      return res.status(400).json({
        success: false,
        message: "Email address and 6-digit verification code are required.",
      });
    }

    const cleanEmail = String(rawEmail).trim().toLowerCase();
    const cleanOtp = String(rawOtp).trim();

    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({
        success: false,
        message: "Verification code must be exactly 6 digits.",
      });
    }

    const verificationResult = await OtpService.verifyOtp(cleanEmail, cleanOtp);

    if (!verificationResult.success) {
      return res.status(400).json({
        success: false,
        code: verificationResult.code || "INVALID_OTP",
        message: verificationResult.message,
        remainingAttempts: verificationResult.remainingAttempts,
      });
    }

    return res.json({
      success: true,
      message: verificationResult.message,
      verificationToken: verificationResult.verificationToken,
      email: cleanEmail,
      name: verificationResult.name,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Step 3: Complete registration and persist user to MongoDB
 */
export async function completeRegistration(req, res, next) {
  try {
    const rawEmail = req.body.email || req.body.userEmail;
    const { name, password, confirmPassword, verificationToken } = req.body;

    if (
      typeof rawEmail !== "string" ||
      typeof password !== "string" ||
      typeof verificationToken !== "string" ||
      !rawEmail.trim() ||
      !password ||
      !verificationToken
    ) {
      return res.status(400).json({
        success: false,
        message: "Email, password, and verification token are required.",
      });
    }

    const cleanEmail = rawEmail.trim().toLowerCase();

    if (!(await isRegistrationAllowed(cleanEmail))) {
      return res.status(403).json({
        success: false,
        message:
          "Admin registration is restricted. Please sign in with an existing administrator account.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Password and password confirmation do not match.",
      });
    }

    // Verify and consume the single-use verification token
    const tokenVerification = await OtpService.consumeVerificationToken(
      cleanEmail,
      verificationToken,
    );
    if (!tokenVerification.valid) {
      return res.status(400).json({
        success: false,
        message:
          "Verification session expired or invalid. Please verify your OTP again.",
      });
    }

    // Double check email isn't already registered
    const existingUser = await UserModel.findByEmail(cleanEmail);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email address is already registered.",
      });
    }

    // Hash password securely using bcrypt
    const hashedPassword = await bcrypt.hash(password, 10);

    const userName = name?.trim() || tokenVerification.name || "Admin User";

    // Create user in MongoDB
    const newUser = await UserModel.create({
      name: userName,
      email: cleanEmail,
      password: hashedPassword,
      role: "admin",
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully. You can now sign in.",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * User Login with bcrypt password check & JWT generation
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await UserModel.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const userId = user.id || user._id?.toString();

    // Sign JWT
    const token = jwt.sign(
      { userId, email: user.email, role: user.role },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn },
    );

    return res.json({
      success: true,
      message: "Authentication successful.",
      token,
      user: {
        id: userId,
        email: user.email,
        name: user.name,
        role: user.role,
        loginTime: new Date().toISOString(),
        expiresIn: config.jwtExpiresIn,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Get active session user
 */
export async function getMe(req, res, next) {
  try {
    return res.json({
      success: true,
      user: req.user,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Change password
 */
export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long.",
      });
    }

    const user = await UserModel.findById(req.user.id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password verification failed.",
      });
    }

    const newHashedPassword = await bcrypt.hash(newPassword, 10);
    await UserModel.updatePassword(req.user.id, newHashedPassword);

    return res.json({
      success: true,
      message:
        "Password changed successfully. Please store your new credentials securely.",
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Update authenticated admin profile (name & email)
 */
export async function updateProfile(req, res, next) {
  try {
    const { name, email } = req.body || {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must be at least 2 characters.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (cleanEmail !== req.user.email?.toLowerCase()) {
      const existing = await UserModel.findByEmail(cleanEmail);
      if (existing && existing.id !== req.user.id) {
        return res.status(409).json({
          success: false,
          message: "This email is already in use by another account.",
        });
      }
    }

    const updated = await UserModel.updateProfile(req.user.id, {
      name: cleanName,
      email: cleanEmail,
    });
    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "User account not found." });
    }

    return res.json({
      success: true,
      message: "Account information updated successfully.",
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
      },
    });
  } catch (err) {
    next(err);
  }
}
