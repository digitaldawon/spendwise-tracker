import crypto from "node:crypto";

import User from "../models/User.js";
import { env } from "../config/env.js";
import { sendEmail } from "./email.service.js";

export function hashResetToken(token) {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
}

export async function requestPasswordReset(email) {
  const token = crypto.randomBytes(32).toString("hex");

  const tokenHash = hashResetToken(token);

  const now = new Date();

  const expiresAt = new Date(
    now.getTime() +
    env.PASSWORD_RESET_EXPIRES_MINUTES * 60 * 1000
  );

  const user = await User.findOneAndUpdate(
    {
      email,

      // Only accounts with an existing password.
      password: { $type: "string" },

      // Prevent repeated requests within one minute.
      $or: [
        { passwordResetRequestedAt: { $exists: false } },
        {
          passwordResetRequestedAt: {
            $lt: new Date(now.getTime() - 60000),
          },
        },
      ],
    },
    {
      $set: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: expiresAt,
        passwordResetRequestedAt: now,
      },
    },
   {
  returnDocument: "after",
}
  ).select("email");

  if (!user) return;

  const resetUrl = new URL(
    "/reset-password",
    env.CLIENT_URL
  );

  resetUrl.hash = new URLSearchParams({
    token,
  }).toString();

  try {
    await sendEmail({
      to: user.email,

      subject: "Reset your SpendWise password",

      text: `
We received a request to reset your SpendWise password.

Reset your password using the following link:

${resetUrl.toString()}

This link expires in ${env.PASSWORD_RESET_EXPIRES_MINUTES} minutes.

If you did not request a password reset, ignore this email.

SpendWise Support
      `.trim(),
    });
  } catch (error) {
    await User.updateOne(
      {
        _id: user._id,
        passwordResetTokenHash: tokenHash,
      },
      {
        $unset: {
          passwordResetTokenHash: "",
          passwordResetExpiresAt: "",
        },
      }
    );

    throw error;
  }
}