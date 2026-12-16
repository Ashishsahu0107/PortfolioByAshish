import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const nodeEnv = process.env.NODE_ENV || "development";
const rawJwtSecret = (process.env.JWT_SECRET || "").trim();

if (nodeEnv === "production" && !rawJwtSecret) {
  throw new Error(
    "FATAL: JWT_SECRET environment variable must be set in production.",
  );
}

if (nodeEnv !== "production" && !rawJwtSecret) {
  console.warn(
    "[Security Warning] JWT_SECRET is not set in server/.env. Using development-only fallback.",
  );
}

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv,
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  mongodbUri: process.env.MONGODB_URI,
  jwtSecret: rawJwtSecret || "dev_only_fallback_secret_do_not_use_in_prod",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "24h",
  get resend() {
    return {
      apiKey: (process.env.RESEND_API_KEY || "").trim(),
      fromEmail:
        process.env.RESEND_FROM_EMAIL ||
        "Portfolio Security <onboarding@resend.dev>",
    };
  },
};
