
import { env } from "../src/config/env.js";

import {
  verifyMailConnection,
} from "../src/config/mail.js";

import {
  sendEmail,
} from "../src/services/email.service.js";

async function testEmail() {
  try {
    console.log("Testing SpendWise email service...");

    await verifyMailConnection();

    const result = await sendEmail({
      to: process.argv[2] || env.SMTP_USER,

      subject: "SpendWise - Email Service Test",

      text: "Your SpendWise email service is working successfully.",

      html: `
        <div style="
          max-width: 550px;
          margin: 30px auto;
          font-family: Arial, sans-serif;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
        ">
          <div style="
            background: #059669;
            color: #ffffff;
            padding: 25px;
            text-align: center;
          ">
            <h1 style="margin: 0;">SpendWise</h1>
            <p>Smarter Spending Starts Here</p>
          </div>

          <div style="padding: 30px;">
            <h2 style="color: #0f172a;">
              Email Service Test
            </h2>

            <p style="color: #475569; line-height: 1.7;">
              Congratulations! Your SpendWise email
              service is working successfully.
            </p>

            <div style="
              background: #ecfdf5;
              padding: 16px;
              border-radius: 8px;
              color: #047857;
            ">
              SMTP configuration successful.
            </div>

            <p style="color: #475569;">
              Your application can now send emails.
            </p>
          </div>

          <div style="
            background: #f8fafc;
            padding: 20px;
            text-align: center;
            color: #64748b;
            font-size: 12px;
          ">
            SpendWise | Personal Finance Management
          </div>
        </div>
      `,
    });

    console.log("Email sent successfully");

    console.log("Message ID:", result.messageId);

    console.log("Accepted:", result.accepted);

    console.log("Rejected:", result.rejected);
  } catch (error) {
    console.error("Email test failed:", error.message);

    process.exitCode = 1;
  }
}

testEmail();
