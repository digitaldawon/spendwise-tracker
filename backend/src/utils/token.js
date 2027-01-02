
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function generateToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      tokenVersion: user.tokenVersion,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN,
      algorithm: "HS256",
      issuer: "spendwise",
      audience: "spendwise-web",
    }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET, {
    algorithms: ["HS256"],
    issuer: "spendwise",
    audience: "spendwise-web",
  });
}
/** Native-only JWT. Never accepted as an authentication cookie. */
export function generateMobileToken(user) {
  return jwt.sign({ sub: user._id.toString(), tokenVersion: user.tokenVersion ?? 0 }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
    algorithm: "HS256",
    issuer: "spendwise",
    audience: "spendwise-mobile",
  });
}
export function verifyMobileToken(token) {
  return jwt.verify(token, env.JWT_SECRET, {
    algorithms: ["HS256"], issuer: "spendwise", audience: "spendwise-mobile",
  });
}
