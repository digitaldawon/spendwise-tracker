
import transporter from "../config/mail.js";
import { env } from "../config/env.js";

export async function sendEmail({
  to,
  subject,
  text,
  html,
}) {
  if (!to || !subject || (!text && !html)) {
    throw new Error("Missing required email fields");
  }

  const info = await transporter.sendMail({
    from: {
      name: env.EMAIL_FROM_NAME,
      address: env.EMAIL_FROM_ADDRESS,
    },

    to,

    subject,

    text,

    html,
  });

  if (!info.accepted?.length) {
    throw new Error("Email was not accepted by the SMTP server");
  }

  return {
    messageId: info.messageId,
    accepted: info.accepted,
    rejected: info.rejected,
  };
}
