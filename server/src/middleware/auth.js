import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { UserModel } from "../models/User.model.js";

export async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Missing or malformed token.",
      });
    }

    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, config.jwtSecret, {
        algorithms: ["HS256"],
      });
    } catch (jwtErr) {
      if (jwtErr.name === "TokenExpiredError") {
        return res.status(401).json({
          success: false,
          message: "Session expired. Please log in again.",
        });
      }
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    // Lookup user in persistent database (MongoDB)
    const userId = decoded.userId || decoded.id || decoded._id || decoded.sub;
    let user = null;
    if (userId) {
      user = await UserModel.findById(userId);
    }
    // Fallback: If userId didn't resolve directly but email is present in token, recover user
    if (!user && decoded.email) {
      user = await UserModel.findByEmail(decoded.email);
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account no longer exists or session revoked.",
      });
    }

    if (String(user.role || "").toLowerCase() !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Administrator privileges are required.",
      });
    }

    // Attach user to request (omit password hash)
    req.user = {
      id: user.id || user._id?.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    };

    next();
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Authentication verification failed.",
    });
  }
}
