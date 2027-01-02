
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { generateToken, generateMobileToken } from "../utils/token.js";

import {
  setAuthCookie,
  clearAuthCookie,
} from "../utils/cookie.js";


import {
  verifyGoogleCredential,
} from "../services/google.service.js";

import { env } from "../config/env.js";


import {
  requestPasswordReset,
  hashResetToken,
} from "../services/password.service.js";

import { sendEmail } from "../services/email.service.js";

function issueMobileOrWebSession(req, res, user) {
  if (req.mobileAuth === true) {
    res.set("Cache-Control", "no-store");
    return { accessToken: generateMobileToken(user) };
  }
  setAuthCookie(res, generateToken(user));
  return {};
}

function validateRecoveryRequest(req) {
  if (!req.mobileAuth && req.get("origin") !== env.CLIENT_URL) {
    throw new AppError("Origin not allowed", 403);
  }

  if (!req.is("application/json")) {
    throw new AppError(
      "Content-Type must be application/json",
      415
    );
  }
}

export const forgotPassword = asyncHandler(
  async (req, res) => {
    validateRecoveryRequest(req);

    const { email } = req.body;

    res.status(202).json({
      success: true,
      message:
        "If an eligible account exists, a password reset link will be sent to your email.",
    });

    // Send email without exposing account existence
    // through differences in response time.
    void requestPasswordReset(email).catch(() => {
      console.error("Password reset email failed");
    });
  }
);

export const resetPassword = asyncHandler(
  async (req, res) => {
    validateRecoveryRequest(req);

    const { token, password } = req.body;

    const tokenHash = hashResetToken(token);
    const debugUser = await User.findOne({
  passwordResetTokenHash: tokenHash,
}).select("+passwordResetExpiresAt +password");

console.log("Password reset diagnostics:", {
  tokenMatched: Boolean(debugUser),
  expiresAt: debugUser?.passwordResetExpiresAt,
  currentTime: new Date(),
  hasPassword: typeof debugUser?.password === "string",
});

    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,

      passwordResetExpiresAt: {
        $gt: new Date(),
      },

      password: { $type: "string" },
    }).select("email");

    if (!user) {
      throw new AppError(
        "Invalid or expired password reset link",
        400
      );
    }

    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    const result = await User.updateOne(
      {
        _id: user._id,
        passwordResetTokenHash: tokenHash,

        passwordResetExpiresAt: {
          $gt: new Date(),
        },
      },
      {
        $set: {
          password: hashedPassword,
          isEmailVerified: true,
        },

        $unset: {
          passwordResetTokenHash: "",
          passwordResetExpiresAt: "",
        },

        $inc: {
          tokenVersion: 1,
        },
      }
    );

    if (result.modifiedCount !== 1) {
      throw new AppError(
        "Invalid or expired password reset link",
        400
      );
    }

    clearAuthCookie(res);

    res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });

    void sendEmail({
      to: user.email,
      subject: "Your SpendWise password was changed",
      text:
        "Your SpendWise password has been changed. " +
        "If you did not make this change, please contact support.",
    }).catch(() => {
      console.error(
        "Password change notification failed"
      );
    });
  }
);

function getPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    currency: user.currency,
    timezone: user.timezone,
    monthlyBudget: user.monthlyBudget,
    emailNotifications: user.emailNotifications,
    isEmailVerified: user.isEmailVerified,
    hasGoogleAccount: Boolean(user.googleId),
    createdAt: user.createdAt,
  };
}

// Register user
export const register = asyncHandler(
  async (req, res) => {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new AppError(
        "An account with this email already exists",
        409
      );
    }

    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    let user;

    try {
      user = await User.create({
        name,
        email,
        password: hashedPassword,
        lastLogin: new Date(),
      });
    } catch (error) {
      if (error.code === 11000) {
        throw new AppError(
          "An account with this email already exists",
          409
        );
      }

      throw error;
    }

    const session = issueMobileOrWebSession(req, res, user);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      ...session,
      user: getPublicUser(user),
    });
  }
);

// Login user
export const login = asyncHandler(
  async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email })
      .select("+password +tokenVersion");

 if (!user || !user.password) {
  throw new AppError(
    "Invalid email or password",
    401
  );
}

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      throw new AppError(
        "Invalid email or password",
        401
      );
    }

    user.lastLogin = new Date();

    await user.save();

    const session = issueMobileOrWebSession(req, res, user);

    res.status(200).json({
      success: true,
      message: "Login successful",
      ...session,
      user: getPublicUser(user),
    });
  }
);

// Logout user
export const logout = asyncHandler(
  async (req, res) => {
    clearAuthCookie(res);

    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  }
);

// Get authenticated user
export const getMe = asyncHandler(
  async (req, res) => {
    res.status(200).json({
      success: true,
      user: getPublicUser(req.user),
    });
  }
);

// Logout from all devices
export const logoutAll = asyncHandler(
  async (req, res) => {
    await User.updateOne(
      { _id: req.user._id },
      { $inc: { tokenVersion: 1 } }
    );

    clearAuthCookie(res);

    res.status(200).json({
      success: true,
      message: "Logged out from all devices",
    });
  }
);


// Google Sign In / Registration

export const googleLogin = asyncHandler(
  async (req, res) => {
    // Only the dedicated native route may bypass the browser Origin check.
    if (!req.mobileAuth && req.get("origin") !== env.CLIENT_URL) {
      throw new AppError("Origin not allowed", 403);
    }

    if (!req.is("application/json")) {
      throw new AppError(
        "Content-Type must be application/json",
        415
      );
    }

    const { credential } = req.body;

    const googleUser = await verifyGoogleCredential(
      credential
    );

    // Check whether this Google account already exists.
    let user = await User.findOne({
      googleId: googleUser.googleId,
    }).select("+tokenVersion");

    let isNewUser = false;

    if (!user) {
      // Prevent automatic merging with existing accounts.
      const existingUser = await User.exists({
        email: googleUser.email,
      });

      if (existingUser) {
        throw new AppError(
          "An account with this email already exists. Please sign in using your existing method.",
          409
        );
      }

      try {
        user = await User.create({
          name: googleUser.name,
          email: googleUser.email,
          googleId: googleUser.googleId,
          isEmailVerified: true,
          lastLogin: new Date(),
        });

        isNewUser = true;
      } catch (error) {
        if (error.code === 11000) {
          throw new AppError(
            "Account already exists. Please try signing in again.",
            409
          );
        }

        throw error;
      }
    } else {
      user.lastLogin = new Date();

      await user.save();
    }

    const session = issueMobileOrWebSession(req, res, user);

    res.status(isNewUser ? 201 : 200).json({
      success: true,
      message: isNewUser
        ? "Account created successfully with Google"
        : "Google login successful",
      ...session,
      user: getPublicUser(user),
    });
  }
);



// Link Google account to an existing user

export const linkGoogleAccount = asyncHandler(
  async (req, res) => {
    if (req.get("origin") !== env.CLIENT_URL) {
      throw new AppError("Origin not allowed", 403);
    }

    if (!req.is("application/json")) {
      throw new AppError(
        "Content-Type must be application/json",
        415
      );
    }

    const { credential, password } = req.body;

    // Retrieve the currently authenticated user.
    const user = await User.findById(
      req.user._id
    ).select("+password +tokenVersion");

    if (
      !user ||
      user.tokenVersion !== req.user.tokenVersion
    ) {
      throw new AppError(
        "Session expired. Please login again.",
        401
      );
    }

    if (!user.password) {
      throw new AppError(
        "This account does not have a password.",
        400
      );
    }

    // Verify the user's existing password.
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      throw new AppError(
        "Incorrect password",
        403
      );
    }

    // Verify the Google identity.
    const googleUser = await verifyGoogleCredential(
      credential
    );

    // Require the same email address.
    if (googleUser.email !== user.email) {
      throw new AppError(
        "Google account email must match your registered email",
        400
      );
    }

    // Prevent replacing an already linked Google identity.
    if (
      user.googleId &&
      user.googleId !== googleUser.googleId
    ) {
      throw new AppError(
        "Another Google account is already linked",
        409
      );
    }

    let updatedUser;

    try {
      updatedUser = await User.findOneAndUpdate(
        {
          _id: user._id,
          email: user.email,
          password: user.password,
          tokenVersion: user.tokenVersion,
          $or: [
            { googleId: { $exists: false } },
            { googleId: googleUser.googleId },
          ],
        },
        {
          $set: {
            googleId: googleUser.googleId,
            isEmailVerified: true,
          },
          $inc: {
            tokenVersion: 1,
          },
        },
       {
  returnDocument: "after",
  runValidators: true,
}
).select("+tokenVersion");
    } catch (error) {
      if (error.code === 11000) {
        throw new AppError(
          "This Google account is already linked",
          409
        );
      }

      throw error;
    }

    if (!updatedUser) {
      throw new AppError(
        "Account has changed. Please try again.",
        409
      );
    }

    // Replace the current session after linking.
    const token = generateToken(updatedUser);

    setAuthCookie(res, token);

    res.status(200).json({
      success: true,
      message: "Google account linked successfully",
      user: getPublicUser(updatedUser),
    });
  }
);


export const updateProfile = asyncHandler(
  async (req, res) => {
    if (!req.is("application/json")) {
      throw new AppError(
        "Content-Type must be application/json",
        415
      );
    }

    const user = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        tokenVersion: req.user.tokenVersion,
      },
      {
        $set: {
          name: req.body.name,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!user) {
      throw new AppError("Session expired", 401);
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: getPublicUser(user),
    });
  }
);


export const updateReportPreference = asyncHandler(
  async (req, res) => {

    if (!req.is("application/json")) {
      throw new AppError(
        "Content-Type must be application/json",
        415
      );
    }

    const { enabled } = req.body;

    if (enabled && !req.user.isEmailVerified) {
      throw new AppError(
        "Verify your email before enabling daily reports",
        400
      );
    }

    const user = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        tokenVersion: req.user.tokenVersion,

        ...(enabled
          ? { isEmailVerified: true }
          : {}),
      },
      {
        $set: {
          "emailNotifications.dailySummary": enabled,
          "emailNotifications.summaryTime": "23:55",
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!user) {
      throw new AppError(
        "Account or session has changed",
        409
      );
    }

    res.status(200).json({
      success: true,

      message: enabled
        ? "Daily PDF reports enabled"
        : "Daily PDF reports disabled",

      user: getPublicUser(user),
    });
  }
);