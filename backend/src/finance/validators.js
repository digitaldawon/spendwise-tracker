import { z } from "zod";
import { validDate, localDate } from "./dates.js";
const amount = z.number().min(-1000000000).max(1000000000).refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 0.0001, "Use at most two decimal places");
export const monthSchema = z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/);
export const openingSchema = z.object({
  amount,
  date: z.string().refine((value) => validDate(value) && value <= localDate(), "Choose a valid date on or before today"),
});
export const categorySchema = z.object({
  type: z.enum(["income", "expense"]),
  name: z.string().trim().min(1).max(60),
});
export const budgetSchema = z.object({
  limit: amount.refine((v) => v >= 0, "Enter a non-negative budget"),
  categories: z.array(z.object({ category: z.string().trim().min(1).max(100), limit: amount.refine((v) => v > 0, "Enter a positive category limit") })).max(100)
}).refine((v) => new Set(v.categories.map((c) => c.category)).size === v.categories.length, "Duplicate categories are not allowed");
