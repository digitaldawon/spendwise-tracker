
import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  registerSchema,
  loginSchema,
  googleLoginSchema,
  linkGoogleSchema,
  forgotPasswordSchema,
resetPasswordSchema,
  updateProfileSchema,
    reportPreferenceSchema,
} from "../validators/auth.validator.js";

import validate from "../middleware/validate.js";
import { protect } from "../middleware/auth.middleware.js";


import {
  register,
  login,
  logout,
  getMe,
  logoutAll,
  googleLogin,
  linkGoogleAccount,
  forgotPassword,
resetPassword,
updateProfile,
 updateReportPreference,
} from "../controllers/auth.controller.js";


const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts. Try again later.",
  },
});



const passwordRecoveryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many attempts. Please try again later.",
  },
});


router.post(
  "/register",
  authLimiter,
  validate(registerSchema),
  register
);

router.post(
  "/login",
  authLimiter,
  validate(loginSchema),
  login
);

router.post(
  "/google",
  authLimiter,
  validate(googleLoginSchema),
  googleLogin
);

router.post(
  "/link-google",
  authLimiter,
  protect,
  validate(linkGoogleSchema),
  linkGoogleAccount
);


router.post(
  "/forgot-password",
  passwordRecoveryLimiter,
  validate(forgotPasswordSchema),
  forgotPassword
);

router.post(
  "/reset-password",
  passwordRecoveryLimiter,
  validate(resetPasswordSchema),
  resetPassword
);

router.post("/logout", logout);

router.get("/me", protect, getMe);

router.post("/logout-all", protect, logoutAll);

router.patch(
  "/profile",
  protect,
  validate(updateProfileSchema),
  updateProfile
);


router.patch(
  "/report-preference",
  protect,
  validate(reportPreferenceSchema),
  updateReportPreference
);

// The native client has no browser Origin or ambient cookie credentials.
function nativeOnly(req, res, next) {
  if (req.get("origin")) {
    return res.status(403).json({ success: false, message: "Use the native application" });
  }
  if (!req.is("application/json")) {
    return res.status(415).json({ success: false, message: "Content-Type must be application/json" });
  }
  req.mobileAuth = true;
  next();
}
router.post("/mobile/register", nativeOnly, authLimiter, validate(registerSchema), register);
router.post("/mobile/login", nativeOnly, authLimiter, validate(loginSchema), login);
router.post("/mobile/google", nativeOnly, authLimiter, validate(googleLoginSchema), googleLogin);
router.post("/mobile/forgot-password", nativeOnly, passwordRecoveryLimiter, validate(forgotPasswordSchema), forgotPassword);

export default router;