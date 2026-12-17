import { Router } from "express";
import {
  sendRegistrationOtp,
  verifyRegistrationOtp,
  completeRegistration,
  login,
  getMe,
  changePassword,
  updateProfile,
} from "../controllers/auth.controller.js";
import { authMiddleware } from "../middleware/auth.js";
import { authLimiter } from "../middleware/security.js";

const router = Router();

// Registration flow endpoints (Rate limited)
router.post("/send-otp", authLimiter, sendRegistrationOtp);
router.post("/verify-otp", authLimiter, verifyRegistrationOtp);
router.post("/register", authLimiter, completeRegistration);

// Public login (Rate limited)
router.post("/login", authLimiter, login);

// Protected session inspection
router.get("/me", authMiddleware, getMe);
router.put("/profile", authMiddleware, updateProfile);

// Protected credential update
router.post("/change-password", authMiddleware, authLimiter, changePassword);

export default router;
