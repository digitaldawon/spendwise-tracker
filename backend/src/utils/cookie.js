
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const cookieName = "spendwise_token";

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

export function setAuthCookie(res, token) {
  const decoded = jwt.decode(token);

  const maxAge = Math.max(
    0,
    decoded.exp * 1000 - Date.now()
  );

  res.cookie(cookieName, token, {
    ...cookieOptions,
    maxAge,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(cookieName, cookieOptions);
}

export { cookieName };