import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import errorHandler from "./middleware/errorHandler.js";
import authRouter from "./route/authRouter.js";
import donationRouter from "./route/donationRouter.js";
import userRouter from "./route/userRouter.js";
import taskRouter from "./route/taskRouter.js";
import aiRouter from "./route/aiRouter.js";
import { getStats } from "./controller/statsController.js";
import { requireAuth } from "./middleware/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

const allowedOrigins = [
  process.env.CLIENT_ORIGIN || "http://localhost:5173",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5000",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);

app.use(express.json({ limit: "1mb" }));

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        connectSrc: ["'self'", ...allowedOrigins],
      },
    },
  })
);

// Origin check for cookie-authenticated state-changing requests (CSRF mitigation)
app.use("/api", (req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ success: false, message: "Forbidden origin" });
  }
  next();
});

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", uptime: Math.round(process.uptime()) });
});

app.use("/api/auth", authRouter);
app.get("/api/stats", requireAuth, getStats);
app.use("/api/donations", donationRouter);
app.use("/api/users", userRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/ai", aiRouter);

app.use("/api/{*splat}", (req, res) => {
  res.status(404).json({ success: false, message: "API endpoint not found" });
});

const distPath = path.join(__dirname, "../frontend/dist");
app.use(express.static(distPath));
app.get("/{*splat}", (req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  res.sendFile(path.join(distPath, "index.html"));
});

app.use(errorHandler);

export default app;
