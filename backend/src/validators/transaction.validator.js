
import { z } from "zod";

import {
  TRANSACTION_TYPES,
  PAYMENT_METHODS,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from "../constants/transaction.constants.js";

const amountSchema = z
  .number()
  .positive("Amount must be greater than zero")
  .max(1000000000, "Amount is too large")
  .refine(
    (value) =>
      Math.abs(
        value * 100 - Math.round(value * 100)
      ) < 0.0001,
    "Amount can have a maximum of two decimal places"
  );

const dateSchema = z
  .string()
  .datetime({ offset: true })
  .transform((value) => new Date(value));

const transactionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Transaction title is required")
    .max(100),

  type: z.enum(TRANSACTION_TYPES),

  amount: amountSchema,

  category: z
    .string()
    .trim()
    .min(1, "Category is required")
    .max(100),

  paymentMethod: z.enum(PAYMENT_METHODS),

  date: dateSchema,

  notes: z.string().trim().max(500).optional(),
});

function validateCategory(data, ctx) {
  const categories =
    data.type === "income"
      ? INCOME_CATEGORIES
      : EXPENSE_CATEGORIES;

  if (!categories.includes(data.category)) {
    ctx.addIssue({
      code: "custom",
      path: ["category"],
      message: "Invalid category for transaction type",
    });
  }
}

export const createTransactionSchema =
  transactionSchema.superRefine(validateCategory);

export const updateTransactionSchema =
  transactionSchema
    .partial()
    .refine(
      (data) => Object.keys(data).length > 0,
      "At least one field must be provided"
    );

export const transactionQuerySchema = z
  .object({
    page: z.coerce
      .number()
      .int()
      .min(1)
      .max(10000)
      .default(1),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .default(20),

    type: z.enum(TRANSACTION_TYPES).optional(),

    category: z.string().trim().max(100).optional(),

    paymentMethod: z.enum(PAYMENT_METHODS).optional(),

    search: z.string().trim().max(100).optional(),

    startDate: dateSchema.optional(),

    endDate: dateSchema.optional(),

    sort: z
      .enum(["newest", "oldest", "highest", "lowest"])
      .default("newest"),
  })
  .refine(
    (data) =>
      !data.startDate ||
      !data.endDate ||
      data.startDate <= data.endDate,
    {
      message: "Invalid date range",
      path: ["endDate"],
    }
  );
