
import nodemailer from "nodemailer";
import { env } from "./env.js";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,

  port: env.SMTP_PORT,

  secure: env.SMTP_SECURE,

  requireTLS: !env.SMTP_SECURE,

  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },

  connectionTimeout: 15000,

  greetingTimeout: 15000,

  socketTimeout: 30000,
});

export async function verifyMailConnection() {
  await transporter.verify();

  console.log("SMTP email service connected successfully");

  return true;
}

export default transporter;
