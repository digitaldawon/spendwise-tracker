import dns from "node:dns";

import dotenv from "dotenv";
import mongoose from "mongoose";
import nodemailer from "nodemailer";

import { fileURLToPath } from "node:url";

import User from "../src/models/User.js";

import {
  localDate,
  addDays,
} from "../src/finance/dates.js";

import {
  getTransactionReport,
  generateTransactionPDF,
} from "../src/services/transactionReport.service.js";

dotenv.config({
  path: fileURLToPath(
    new URL("../.env", import.meta.url)
  ),
  quiet: true,
});

if (process.env.GITHUB_ACTIONS !== "true") {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

const scheduled =
  process.argv.includes("--scheduled") &&
  process.env.GITHUB_EVENT_NAME === "schedule";

const testMode = process.argv.includes("--test");

const dryRun = !scheduled && !testMode;

const testEmail =
  process.env.REPORT_TEST_EMAIL?.trim().toLowerCase();

function getScheduledDate() {
  const now = new Date();

  const today = localDate(now);

  const cutoff = new Date(
    `${today}T23:55:00+05:30`
  );

  return now >= cutoff
    ? today
    : addDays(today, -1);
}

async function run() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing");
  }

  if (testMode && !testEmail) {
    throw new Error(
      "REPORT_TEST_EMAIL is required for test mode"
    );
  }

  const reportDate = scheduled
    ? getScheduledDate()
    : process.env.REPORT_TEST_DATE || localDate();

  const cutoff = scheduled
    ? new Date(`${reportDate}T23:55:00+05:30`)
    : undefined;

  let transporter;

  if (!dryRun) {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      throw new Error("SMTP credentials are missing");
    }

    const secure = process.env.SMTP_SECURE === "true";

    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT || (secure ? 465 : 587)),
      secure,

      requireTLS: !secure,

      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },

      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 30000,
    });
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "spendwise",
      serverSelectionTimeoutMS: 15000,
    });

    if (transporter) {
      await transporter.verify();
    }

    const deliveries =
      mongoose.connection.collection(
        "daily_report_deliveries"
      );

    const filter = {
      isEmailVerified: true,
      "emailNotifications.dailySummary": true,

      ...(testMode ? { email: testEmail } : {}),
    };

    const users = User.find(filter)
      .select("_id name email")
      .lean()
      .cursor();

    const stats = {
      eligible: 0,
      sent: 0,
      empty: 0,
      alreadyProcessed: 0,
      preview: 0,
      failed: 0,
    };

    for await (const user of users) {
      stats.eligible += 1;

      const deliveryId =
        `${user._id.toString()}:${reportDate}`;

      let claimed = false;

      try {
        if (
          scheduled &&
          await deliveries.findOne({ _id: deliveryId })
        ) {
          stats.alreadyProcessed += 1;
          continue;
        }

        const report = await getTransactionReport({
          userId: user._id,
          name: user.name,
          startDate: reportDate,
          endDate: reportDate,
          createdBefore: cutoff,
        });

        // Skip days without any transactions
        if (report.summary.count === 0) {
          stats.empty += 1;
          continue;
        }

        if (dryRun) {
          stats.preview += 1;
          continue;
        }

        const pdf = await generateTransactionPDF(report);

        // Recheck eligibility before sending.
        const currentUser = await User.findOne({
          _id: user._id,
          email: user.email,
          isEmailVerified: true,
          "emailNotifications.dailySummary": true,
        }).lean();

        if (!currentUser) continue;

        // Prevent duplicate scheduled emails.
        if (scheduled) {
          try {
            await deliveries.insertOne({
              _id: deliveryId,
              userId: user._id,
              reportDate,
              status: "sending",
              createdAt: new Date(),
            });

            claimed = true;
          } catch (error) {
            if (error.code === 11000) {
              stats.alreadyProcessed += 1;
              continue;
            }

            throw error;
          }
        }

        const result = await transporter.sendMail({
          from: {
            name: process.env.EMAIL_FROM_NAME ||
              "Dawon SpendWise",

            address: process.env.EMAIL_FROM_ADDRESS ||
              process.env.SMTP_USER,
          },

          to: currentUser.email,

          subject:
            `${testMode ? "[TEST] " : ""}SpendWise Daily Report - ${reportDate}`,

          text: [
            `Hello ${currentUser.name},`,
            "",
            `Your SpendWise transaction report for ${reportDate} is attached.`,
            "",
            "You can manage daily email reports from your account settings.",
            "",
            "Dawon SpendWise",
          ].join("\n"),

          attachments: [
            {
              filename: `SpendWise-${reportDate}.pdf`,
              content: pdf,
              contentType: "application/pdf",
            },
          ],
        });

        if (!result.accepted?.length) {
          throw new Error("SMTP delivery not accepted");
        }

        if (claimed) {
          await deliveries.updateOne(
            { _id: deliveryId },
            {
              $set: {
                status: "sent",
                sentAt: new Date(),
                messageId: result.messageId,
              },
            }
          );
        }

        stats.sent += 1;

      } catch (error) {
        stats.failed += 1;

        console.error(
          "Report delivery failed:",
          error.code || error.name
        );

        // An interrupted SMTP operation may have succeeded.
        // Do not automatically resend an ambiguous delivery.
        if (claimed) {
          await deliveries.updateOne(
            { _id: deliveryId },
            {
              $set: {
                status: "uncertain",
                failedAt: new Date(),
              },
            }
          ).catch(() => {});
        }
      }
    }

    console.log("Daily report date:", reportDate);
    console.log("Delivery statistics:", stats);

    if (stats.failed) {
      process.exitCode = 1;
    }

  } finally {
    transporter?.close();
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error(
    "Daily report job failed:",
    error.code || error.name
  );

  process.exitCode = 1;
});