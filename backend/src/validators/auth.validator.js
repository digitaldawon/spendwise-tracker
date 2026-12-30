
import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100),

  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(254)
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password must not exceed 72 bytes"
    ),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(254)
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(1, "Password is required")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Invalid password"
    ),
});


export const googleLoginSchema = z.object({
  credential: z
    .string()
    .min(1, "Google credential is required")
    .max(16384, "Invalid Google credential"),
});


export const linkGoogleSchema = googleLoginSchema.extend({
  password: loginSchema.shape.password,
});

export const forgotPasswordSchema = z.object({
  email: loginSchema.shape.email,
});

export const resetPasswordSchema = z.object({
  token: z
    .string()
    .regex(/^[a-f0-9]{64}$/, "Invalid reset token"),

  password: registerSchema.shape.password,
});


export const updateProfileSchema = z.object({
  name: registerSchema.shape.name,
}).strict();

export const reportPreferenceSchema = z.object({
  enabled: z.boolean(),
}).strict();