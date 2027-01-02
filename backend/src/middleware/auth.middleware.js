
import User from "../models/User.js";
import { verifyToken, verifyMobileToken } from "../utils/token.js";
import { cookieName } from "../utils/cookie.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const protect = asyncHandler(
  async (req, res, next) => {
    const authorization = req.get("authorization");
    const bearer = authorization?.match(/^Bearer ([^\s]+)$/i)?.[1];
    if (authorization && !bearer) throw new AppError("Invalid authorization header", 401);
    const token = bearer || req.cookies[cookieName];

    if (!token) {
      throw new AppError(
        "Please login to continue",
        401
      );
    }

    let decoded;

    try {
      decoded = bearer ? verifyMobileToken(token) : verifyToken(token);
    } catch {
      throw new AppError(
        "Invalid or expired session",
        401
      );
    }

    const user = await User.findById(decoded.sub)
      .select("+tokenVersion");

    if (!user) {
      throw new AppError("User not found", 401);
    }

    if (user.tokenVersion !== decoded.tokenVersion) {
      throw new AppError(
        "Session expired. Please login again.",
        401
      );
    }

    req.user = user;

    next();
  }
);