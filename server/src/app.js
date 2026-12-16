import express from "express";
import cors from "cors";
import { config } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import {
  securityHeaders,
  sanitizeRequest,
  apiLimiter,
} from "./middleware/security.js";

// Routes
import authRoutes from "./routes/auth.routes.js";
import developerRoutes from "./routes/developer.routes.js";
import aboutRoutes from "./routes/about.routes.js";
import skillsRoutes from "./routes/skills.routes.js";
import projectsRoutes from "./routes/projects.routes.js";
import experienceRoutes from "./routes/experience.routes.js";
import sectionsRoutes from "./routes/sections.routes.js";
import formsRoutes from "./routes/forms.routes.js";
import overviewRoutes from "./routes/overview.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import bundleRoutes from "./routes/bundle.routes.js";

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Global Security Headers & Rate Limiting
app.use(securityHeaders);
app.use("/api", (req, res, next) => {
  if (req.path === "/health") return next();
  return apiLimiter(req, res, next);
});

// Middleware
const extraOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const allowedOrigins = [
  config.clientUrl,
  "https://iamashish.vercel.app",
  ...extraOrigins,
  ...(process.env.NODE_ENV !== "production"
    ? [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
      ]
    : []),
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, Postman)
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        process.env.NODE_ENV !== "production"
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Accept",
      "X-Requested-With",
    ],
  }),
);

import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(sanitizeRequest);
app.use(
  "/uploads",
  (_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "default-src 'none'");
    next();
  },
  express.static(uploadsDir),
);

// Root status endpoint (only when not serving a built SPA bundle)
app.get("/", (req, res, next) => {
  if (fs.existsSync(clientIndexHtml)) {
    return next();
  }
  return res.json({
    success: true,
    message: "Portfolio API Server is operational.",
    health: "/api/health",
    timestamp: new Date().toISOString(),
  });
});

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "ok",
    message: "Portfolio API Server is operational.",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.use("/api/auth", authRoutes);
app.use("/api/developer", developerRoutes);
app.use("/api/about", aboutRoutes);
app.use("/api/skills", skillsRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/experience", experienceRoutes);
app.use("/api/sections", sectionsRoutes);
app.use("/api/forms", formsRoutes);
app.use("/api/overview", overviewRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/portfolio-bundle", bundleRoutes);
app.use("/api/bundle", bundleRoutes);

// Catch-all 404 for API endpoints
app.all("/api/*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint ${req.method} ${req.originalUrl} not found.`,
  });
});

// SPA Fallback: serve built client bundle for nested frontend routes when present
const clientDistDir = path.resolve(__dirname, "../../client/dist");
const clientIndexHtml = path.join(clientDistDir, "index.html");

if (fs.existsSync(clientIndexHtml)) {
  app.use(express.static(clientDistDir));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) {
      return next();
    }
    return res.sendFile(clientIndexHtml);
  });
}

// Centralized Error Handling
app.use(errorHandler);

export default app;
