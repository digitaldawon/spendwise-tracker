
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  CLIENT_URL: z.string().url(),

  MONGODB_URI: z.string().min(1),

  JWT_SECRET: z.string().min(32),

  JWT_EXPIRES_IN: z.string().default("7d"),

  GOOGLE_CLIENT_ID: z.string().min(1),

  APP_NAME: z.string().default("SpendWise"),

  APP_TIMEZONE: z.string().default("Asia/Kolkata"),

  // SMTP configuration
  SMTP_HOST: z.string().min(1).default("smtp.gmail.com"),

  SMTP_PORT: z.coerce.number().int().positive().default(587),

  SMTP_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),

SMTP_USER: z.string().email().optional(),

SMTP_PASS: z.string().min(1).optional(),

EMAIL_FROM_ADDRESS: z.string().email().optional(),

  
EMAIL_FROM_NAME: z
  .string()
  .min(1)
  .default("SpendWise"),

PASSWORD_RESET_EXPIRES_MINUTES: z.coerce
  .number()
  .int()
  .min(5)
  .max(60)
  .default(15),

  // Email verification configuration
  EMAIL_VERIFICATION_EXPIRES_MINUTES: z.coerce
    .number()
    .int()
    .positive()
    .default(30),
});


const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(
    "Invalid environment configuration:",
    result.error.flatten().fieldErrors
  );

  process.exit(1);
}



export const env = result.data;
