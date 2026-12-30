
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import mongoose from "mongoose";
import {rateLimit} from "express-rate-limit";

import { env } from "./config/env.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";
import authRoutes from "./routes/auth.routes.js";
import transactionRoutes from "./routes/transaction.routes.js";
import financeRoutes from "./routes/finance.routes.js";

import dailyItemsRoutes from "./routes/dailyItems.routes.js";
import debtRoutes from "./routes/debt.routes.js";

const app = express();

// Security middleware
app.disable("x-powered-by");
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Request parsers
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());


app.use("/api", (req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.get("origin");

  if (origin && origin !== env.CLIENT_URL) {
    return res.status(403).json({
      success: false,
      message: "Origin not allowed",
    });
  }

  next();
});

// Development logging
if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// API rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);


// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to SpendWise API",
    version: "1.0.0",
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SpendWise API is running",
    environment: env.NODE_ENV,
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Transaction routes
app.use("/api/transactions", transactionRoutes);
app.use("/api/finance", financeRoutes);

app.use("/api/daily-items", dailyItemsRoutes);
app.use("/api/debts", debtRoutes);

// Error middleware
app.use(notFound);
app.use(errorHandler);

export default app;