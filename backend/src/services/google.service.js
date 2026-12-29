import { OAuth2Client } from "google-auth-library";

import { env } from "../config/env.js";
import AppError from "../utils/AppError.js";

const googleClient = new OAuth2Client(
  env.GOOGLE_CLIENT_ID
);

export async function verifyGoogleCredential(credential) {
  let payload;

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.GOOGLE_CLIENT_ID,
    });

    payload = ticket.getPayload();
  } catch {
    throw new AppError(
      "Invalid or expired Google credential",
      401
    );
  }

  if (
    !payload?.sub ||
    !payload?.email ||
    payload.email_verified !== true
  ) {
    throw new AppError(
      "Google account could not be verified",
      401
    );
  }

  const email = payload.email.trim().toLowerCase();

  // Accept Google-hosted email accounts for now.
  if (!email.endsWith("@gmail.com") && !payload.hd) {
    throw new AppError(
      "Please use a Gmail or Google Workspace account",
      403
    );
  }

  const name = payload.name?.trim().slice(0, 100);

  return {
    googleId: payload.sub,
    email,
    name: name && name.length >= 2
      ? name
      : "Google User",
    isEmailVerified: true,
  };
}