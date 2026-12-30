import PDFDocument from "pdfkit";

import Transaction from "../models/Transaction.js";
import AppError from "../utils/AppError.js";

import {
  localDate,
  validDate,
  dayStart,
  addDays,
  TIMEZONE,
} from "../finance/dates.js";

const colors = {
  navy: "#092650",
  blue: "#104981",
  teal: "#08796d",
  gold: "#e8ad2a",
  red: "#b42338",
  ink: "#14283f",
  muted: "#596d85",
  line: "#dce5f0",
  light: "#f5f8fc",
  white: "#ffffff",
};

const formatAmount = (paise) =>
  new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);

const cleanText = (value) =>
  String(value ?? "").replace(/\s+/g, " ").trim();

const paymentLabels = {
  cash: "Cash",
  upi: "UPI",
  credit_card: "Credit Card",
  debit_card: "Debit Card",
  bank_transfer: "Bank Transfer",
  other: "Other",
};

// Retrieve transactions from MongoDB
export async function getTransactionReport({
  userId,
  name,
  startDate,
  endDate,
    createdBefore,
}) {
  if (
    typeof startDate !== "string" ||
    typeof endDate !== "string" ||
    !validDate(startDate) ||
    !validDate(endDate) ||
    startDate > endDate ||
    endDate > localDate()
  ) {
    throw new AppError("Invalid report date range", 400);
  }

  const days =
    (Date.parse(endDate) - Date.parse(startDate)) /
      86400000 +
    1;

  if (days > 366) {
    throw new AppError(
      "Select a date range of 366 days or less",
      400
    );
  }

  const transactions = await Transaction.find({
  user: userId,

  date: {
    $gte: dayStart(startDate),
    $lt: dayStart(addDays(endDate)),
  },

  ...(createdBefore
    ? {
        createdAt: {
          $lte: createdBefore,
        },
      }
    : {}),
})
  .select(
    "title type amountInPaise category paymentMethod date notes"
  )
  .sort({ date: 1, _id: 1 })
  .limit(5001)
  .lean();

  if (transactions.length > 5000) {
    throw new AppError(
      "Too many transactions. Select a shorter date range.",
      400
    );
  }

  const income = transactions.reduce(
    (total, item) =>
      total +
      (item.type === "income" ? item.amountInPaise : 0),
    0
  );

  const expense = transactions.reduce(
    (total, item) =>
      total +
      (item.type === "expense" ? item.amountInPaise : 0),
    0
  );

  return {
    name,
    startDate,
    endDate,
    generatedAt: new Date(),
    transactions,
    summary: {
      income,
      expense,
      balance: income - expense,
      count: transactions.length,
    },
  };
}

// Generate PDF document
export function generateTransactionPDF(report) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 42,
      autoFirstPage: false,
      info: {
        Title: "Dawon SpendWise - Transaction Report",
        Author: "Dawon SpendWise",
      },
    });

    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const margin = 42;

    let pageNumber = 0;
    let y = 0;
    let contentWidth = 0;

    // Page header and footer
    function drawPage() {
      doc.addPage();

      pageNumber += 1;
      contentWidth = doc.page.width - margin * 2;

      doc
        .rect(0, 0, doc.page.width, 86)
        .fill(colors.navy);

      doc
        .rect(0, 86, doc.page.width, 4)
        .fill(colors.gold);

      doc
        .font("Helvetica-Bold")
        .fontSize(22)
        .fillColor(colors.white)
        .text("DAWON SPENDWISE", margin, 25);

      doc
        .font("Helvetica")
        .fontSize(11)
        .fillColor("#d8eaff")
        .text("Transaction Report", margin, 55);

      const footerY = doc.page.height - 58;

      doc
        .moveTo(margin, footerY - 8)
        .lineTo(doc.page.width - margin, footerY - 8)
        .strokeColor(colors.line)
        .stroke();

      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor(colors.muted)
        .text(
          "Dawon SpendWise | Private financial report",
          margin,
          footerY,
          { lineBreak: false }
        );

      doc.text(
        `Page ${pageNumber}`,
        doc.page.width - margin - 55,
        footerY,
        { lineBreak: false }
      );

      y = 110;
    }

    // Transaction table header
    function drawTableHeader() {
      doc
        .roundedRect(margin, y, contentWidth, 28, 5)
        .fill(colors.blue);

      doc
        .font("Helvetica-Bold")
        .fontSize(9)
        .fillColor(colors.white);

      doc.text("DATE", margin + 8, y + 9, {
        lineBreak: false,
      });

      doc.text("TRANSACTION", margin + 80, y + 9, {
        lineBreak: false,
      });

      doc.text("TYPE", margin + 326, y + 9, {
        lineBreak: false,
      });

      doc.text("AMOUNT (INR)", margin + 390, y + 9, {
        lineBreak: false,
      });

      y += 28;
    }

    drawPage();

    // Account information
    doc
      .font("Helvetica-Bold")
      .fontSize(14)
      .fillColor(colors.ink)
      .text(
        `Account: ${cleanText(report.name)}`,
        margin,
        y,
        { width: contentWidth }
      );

    y = doc.y + 8;

    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor(colors.muted)
      .text(
        `Period: ${report.startDate} to ${report.endDate}`,
        margin,
        y
      );

    const generatedDate = new Intl.DateTimeFormat(
      "en-IN",
      {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: TIMEZONE,
      }
    ).format(report.generatedAt);

    doc.text(`Generated: ${generatedDate} IST`);

    y = doc.y + 20;

    // Income, expense and balance cards
    const cardWidth = (contentWidth - 20) / 3;

    const cards = [
      [
        "TOTAL INCOME",
        report.summary.income,
        colors.teal,
      ],
      [
        "TOTAL EXPENSES",
        report.summary.expense,
        colors.red,
      ],
      [
        "NET CASH FLOW",
        report.summary.balance,
        colors.blue,
      ],
    ];

    cards.forEach(([label, amount, color], index) => {
      const x = margin + index * (cardWidth + 10);
      const formattedAmount = formatAmount(amount);

      doc
        .roundedRect(x, y, cardWidth, 72, 8)
        .fill(colors.light);

      doc
        .font("Helvetica-Bold")
        .fontSize(9)
        .fillColor(colors.muted)
        .text(label, x + 12, y + 13);

      let fontSize = 13;

      doc.fontSize(fontSize);

      while (
        doc.widthOfString(formattedAmount) >
          cardWidth - 24 &&
        fontSize > 8
      ) {
        fontSize -= 1;
        doc.fontSize(fontSize);
      }

      doc
        .fillColor(color)
        .text(formattedAmount, x + 12, y + 33, {
          width: cardWidth - 24,
          lineBreak: false,
        });

      doc
        .font("Helvetica")
        .fontSize(8)
        .text("INR", x + 12, y + 54);
    });

    y += 92;

    // Transaction count
    doc
      .font("Helvetica-Bold")
      .fontSize(12)
      .fillColor(colors.ink)
      .text(
        `Transactions (${report.summary.count})`,
        margin,
        y
      );

    y += 25;

    drawTableHeader();

    // Empty transaction report
    if (!report.transactions.length) {
      doc
        .font("Helvetica")
        .fontSize(11)
        .fillColor(colors.muted)
        .text(
          "No transactions recorded for this period.",
          margin + 10,
          y + 20
        );
    }

    // Render transaction rows
    report.transactions.forEach((item, index) => {
      const details = [
        cleanText(item.title),

        `${cleanText(item.category)} | ${
          paymentLabels[item.paymentMethod] ||
          cleanText(item.paymentMethod)
        }`,

        item.notes
          ? `Note: ${cleanText(item.notes)}`
          : "",
      ]
        .filter(Boolean)
        .join("\n");

      doc.font("Helvetica").fontSize(9.5);

      const rowHeight = Math.max(
        44,
        doc.heightOfString(details, {
          width: 232,
          lineGap: 2,
        }) + 20
      );

      // Automatically create next page
      if (y + rowHeight > doc.page.height - 80) {
        drawPage();
        drawTableHeader();
      }

      // Alternating row background
      if (index % 2 === 0) {
        doc
          .rect(
            margin,
            y,
            contentWidth,
            rowHeight
          )
          .fill(colors.light);
      }

      // Date
      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor(colors.ink)
        .text(
          localDate(item.date),
          margin + 8,
          y + 10,
          { width: 65 }
        );

      // Transaction details
      doc
        .fontSize(9.5)
        .text(
          details,
          margin + 80,
          y + 10,
          {
            width: 232,
            lineGap: 2,
          }
        );

      // Transaction type
      doc
        .fontSize(9)
        .fillColor(
          item.type === "income"
            ? colors.teal
            : colors.red
        )
        .text(
          item.type === "income"
            ? "Income"
            : "Expense",
          margin + 326,
          y + 10,
          { width: 60 }
        );

      // Amount
      doc
        .font("Helvetica-Bold")
        .fontSize(9)
        .text(
          formatAmount(item.amountInPaise),
          margin + 390,
          y + 10,
          {
            width: contentWidth - 398,
            align: "right",
          }
        );

      y += rowHeight;

      // Row separator
      doc
        .moveTo(margin, y)
        .lineTo(margin + contentWidth, y)
        .strokeColor(colors.line)
        .stroke();
    });

    doc.end();
  });
}