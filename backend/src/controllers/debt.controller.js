import mongoose from "mongoose";

import Debt, {
  MAX_DEBT_AMOUNT,
  MAX_PAYMENTS,
} from "../models/Debt.js";

import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

import {
  localDate,
  validDate,
} from "../finance/dates.js";

function validateId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError("Invalid ID", 400);
  }
}

function text(value, label, max, required = false) {
  if (value === undefined) value = "";

  if (typeof value !== "string") {
    throw new AppError(`Invalid ${label}`, 400);
  }

  const result = value.trim();

  if (
    result.length > max ||
    (required && !result)
  ) {
    throw new AppError(`Enter a valid ${label}`, 400);
  }

  return result;
}

function money(value) {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    throw new AppError("Enter a valid amount", 400);
  }

  const paise = Math.round(value * 100);

  if (
    !Number.isSafeInteger(paise) ||
    Math.abs(value * 100 - paise) > 0.0001 ||
    paise <= 0 ||
    paise > MAX_DEBT_AMOUNT
  ) {
    throw new AppError("Enter a valid amount", 400);
  }

  return paise;
}

function checkDate(value, allowFuture = false) {
  if (
    typeof value !== "string" ||
    !validDate(value) ||
    (!allowFuture && value > localDate())
  ) {
    throw new AppError("Invalid date", 400);
  }

  return value;
}

function debtPayload(body = {}) {
  if (!body || typeof body !== "object") {
    throw new AppError("Invalid loan details", 400);
  }

  if (!["borrowed", "lent"].includes(body.direction)) {
    throw new AppError("Select a valid loan type", 400);
  }

  const date = checkDate(body.date);

  const dueDate =
    body.dueDate === undefined ||
    body.dueDate === "" ||
    body.dueDate === null
      ? null
      : checkDate(body.dueDate, true);

  if (dueDate && dueDate < date) {
    throw new AppError(
      "Due date cannot be before the loan date",
      400
    );
  }

  return {
    name: text(body.name, "loan name", 100, true),
    person: text(body.person, "person name", 100),
    direction: body.direction,
    amountInPaise: money(body.amount),
    date,
    dueDate,
    notes: text(body.notes, "notes", 500),
  };
}

function paymentPayload(body = {}, loanDate) {
  if (!body || typeof body !== "object") {
    throw new AppError("Invalid payment details", 400);
  }

  const date = checkDate(body.date);

  if (date < loanDate) {
    throw new AppError(
      "Payment cannot be before the loan date",
      400
    );
  }

  return {
    amountInPaise: money(body.amount),
    date,
    notes: text(body.notes, "payment notes", 500),
  };
}

function paidTotal(debt) {
  return (debt.payments || []).reduce(
    (sum, payment) => sum + payment.amountInPaise,
    0
  );
}

function remainingTotal(debt) {
  return debt.amountInPaise - paidTotal(debt);
}

function formatPayment(payment) {
  return {
    id: payment._id.toString(),
    amount: payment.amountInPaise / 100,
    date: payment.date,
    notes: payment.notes || "",
    createdAt: payment.createdAt,
  };
}

function formatDebt(debt, includePayments = false) {
  const paid = paidTotal(debt);
  const remaining = debt.amountInPaise - paid;

  const result = {
    id: debt._id.toString(),
    name: debt.name,
    person: debt.person || "",
    direction: debt.direction,
    amount: debt.amountInPaise / 100,
    paid: paid / 100,
    remaining: remaining / 100,
    date: debt.date,
    dueDate: debt.dueDate,
    notes: debt.notes || "",
    paymentCount: debt.payments.length,
    completed: remaining === 0,
    overdue: Boolean(
      remaining > 0 &&
      debt.dueDate &&
      debt.dueDate < localDate()
    ),
    status:
      remaining === 0
        ? "completed"
        : paid > 0
          ? "partial"
          : "pending",
    createdAt: debt.createdAt,
    updatedAt: debt.updatedAt,
  };

  if (includePayments) {
    result.payments = Array.from(debt.payments)
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) ||
          String(b._id).localeCompare(String(a._id))
      )
      .map(formatPayment);
  }

  return result;
}

async function findDebt(user, debtId) {
  validateId(debtId);

  const debt = await Debt.findOne({
    _id: debtId,
    user,
  });

  if (!debt) {
    throw new AppError("Loan not found", 404);
  }

  return debt;
}

async function saveDebt(debt) {
  try {
    await debt.save();
  } catch (error) {
    if (
      error.name === "VersionError" ||
      error.name === "DocumentNotFoundError"
    ) {
      throw new AppError(
        "Loan changed on another device. Refresh and try again.",
        409
      );
    }

    throw error;
  }
}

function ensurePaymentCapacity(debt) {
  if (debt.payments.length >= MAX_PAYMENTS) {
    throw new AppError(
      "This loan has reached its payment history limit",
      400
    );
  }
}

function findPayment(debt, paymentId) {
  validateId(paymentId);

  const payment = debt.payments.id(paymentId);

  if (!payment) {
    throw new AppError("Payment not found", 404);
  }

  return payment;
}

export const createDebt = asyncHandler(
  async (req, res) => {
    const values = debtPayload(req.body);

    const debt = await Debt.create({
      ...values,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Loan added successfully",
      debt: formatDebt(debt, true),
    });
  }
);

export const getDebts = asyncHandler(
  async (req, res) => {
    const debts = await Debt.find({
      user: req.user._id,
    })
      .select(
        "name person direction amountInPaise date dueDate notes payments.amountInPaise createdAt updatedAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    const initial = () => ({
      total: 0,
      paid: 0,
      remaining: 0,
      activeCount: 0,
      completedCount: 0,
    });

    const summary = {
      borrowed: initial(),
      lent: initial(),
    };

    for (const debt of debts) {
      const item = summary[debt.direction];
      const paid = paidTotal(debt);
      const remaining = debt.amountInPaise - paid;

      item.total += debt.amountInPaise;
      item.paid += paid;
      item.remaining += remaining;

      if (remaining === 0) {
        item.completedCount += 1;
      } else {
        item.activeCount += 1;
      }
    }

    for (const direction of ["borrowed", "lent"]) {
      const item = summary[direction];

      item.total /= 100;
      item.paid /= 100;
      item.remaining /= 100;
    }

    res.json({
      success: true,
      summary,
      debts: debts.map((debt) => formatDebt(debt)),
    });
  }
);

export const getDebt = asyncHandler(
  async (req, res) => {
    const debt = await findDebt(
      req.user._id,
      req.params.debtId
    );

    res.json({
      success: true,
      debt: formatDebt(debt, true),
    });
  }
);

export const updateDebt = asyncHandler(
  async (req, res) => {
    const debt = await findDebt(
      req.user._id,
      req.params.debtId
    );

    const values = debtPayload(req.body);

    if (values.amountInPaise < paidTotal(debt)) {
      throw new AppError(
        "Loan amount cannot be less than the amount already paid",
        400
      );
    }

    if (
      debt.payments.some(
        (payment) => payment.date < values.date
      )
    ) {
      throw new AppError(
        "Loan date cannot be after an existing payment",
        400
      );
    }

    debt.set(values);

    await saveDebt(debt);

    res.json({
      success: true,
      message: "Loan updated successfully",
      debt: formatDebt(debt, true),
    });
  }
);

export const removeDebt = asyncHandler(
  async (req, res) => {
    const debt = await findDebt(
      req.user._id,
      req.params.debtId
    );

    const result = await Debt.deleteOne({
      _id: debt._id,
      user: req.user._id,
      __v: debt.__v,
    });

    if (result.deletedCount !== 1) {
      throw new AppError(
        "Loan has changed. Refresh and try again.",
        409
      );
    }

    res.json({
      success: true,
      message: "Loan deleted successfully",
    });
  }
);

export const recordPayment = asyncHandler(
  async (req, res) => {
    const debt = await findDebt(
      req.user._id,
      req.params.debtId
    );

    const payment = paymentPayload(
      req.body,
      debt.date
    );

    if (payment.amountInPaise > remainingTotal(debt)) {
      throw new AppError(
        "Payment exceeds the remaining loan amount",
        400
      );
    }

    ensurePaymentCapacity(debt);

    debt.payments.push(payment);

    await saveDebt(debt);

    res.status(201).json({
      success: true,
      message:
        remainingTotal(debt) === 0
          ? "Loan fully settled!"
          : "Payment recorded successfully",
      debt: formatDebt(debt, true),
    });
  }
);

export const updatePayment = asyncHandler(
  async (req, res) => {
    const debt = await findDebt(
      req.user._id,
      req.params.debtId
    );

    const payment = findPayment(
      debt,
      req.params.paymentId
    );

    const values = paymentPayload(
      req.body,
      debt.date
    );

    const paidWithoutPayment =
      paidTotal(debt) - payment.amountInPaise;

    if (
      paidWithoutPayment + values.amountInPaise >
      debt.amountInPaise
    ) {
      throw new AppError(
        "Total repayments cannot exceed the loan amount",
        400
      );
    }

    payment.set(values);

    await saveDebt(debt);

    res.json({
      success: true,
      message: "Payment updated successfully",
      debt: formatDebt(debt, true),
    });
  }
);

export const removePayment = asyncHandler(
  async (req, res) => {
    const debt = await findDebt(
      req.user._id,
      req.params.debtId
    );

    const payment = findPayment(
      debt,
      req.params.paymentId
    );

    const index = debt.payments.findIndex(
      (item) => item._id.equals(payment._id)
    );

    debt.payments.splice(index, 1);

    await saveDebt(debt);

    res.json({
      success: true,
      message: "Payment deleted successfully",
      debt: formatDebt(debt, true),
    });
  }
);

export const settleDebt = asyncHandler(
  async (req, res) => {
    const debt = await findDebt(
      req.user._id,
      req.params.debtId
    );

    if (req.body?.confirm !== true) {
      throw new AppError(
        "Confirm the final repayment before settling",
        400
      );
    }

    const remaining = remainingTotal(debt);

    if (remaining === 0) {
      return res.json({
        success: true,
        message: "Loan is already settled",
        debt: formatDebt(debt, true),
      });
    }

    ensurePaymentCapacity(debt);

    const date = checkDate(
      req.body?.date || localDate()
    );

    if (date < debt.date) {
      throw new AppError(
        "Payment cannot be before the loan date",
        400
      );
    }

    debt.payments.push({
      amountInPaise: remaining,
      date,
      notes: "Final settlement",
    });

    await saveDebt(debt);

    res.json({
      success: true,
      message: "Loan fully settled!",
      debt: formatDebt(debt, true),
    });
  }
);
