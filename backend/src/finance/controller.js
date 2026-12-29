import Transaction from "../models/Transaction.js";
import FinanceProfile from "../models/FinanceProfile.js";
import FinanceBudget from "../models/FinanceBudget.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import { categoryOptions } from "./categories.js";
import { monthSchema } from "./validators.js";
import { localDate, dayStart, addDays, monthRange, inRupees, totals, TIMEZONE } from "./dates.js";

const getProfile = (user) => FinanceProfile.findOne({ user }).lean();
const publicProfile = (profile) => ({
  openingBalance: profile?.openingDate ? { amount: inRupees(profile.openingBalanceInPaise), date: profile.openingDate } : null,
  categories: categoryOptions(profile),
  customCategories: { income: profile?.incomeCategories || [], expense: profile?.expenseCategories || [] },
});
const totalByType = { $group: { _id: "$type", amount: { $sum: "$amountInPaise" }, count: { $sum: 1 } } };
const monthFilter = (month, today) => {
  const { first, after } = monthRange(month);
  const end = after < addDays(today) ? after : addDays(today);
  return { date: { $gte: dayStart(first), $lt: dayStart(end) } };
};
function parseMonth(value) {
  const result = monthSchema.safeParse(value);
  if (!result.success) throw new AppError("Choose a valid month (YYYY-MM)", 400);
  return result.data;
}
function serializeBudget(budget, month, defaultLimit = 0) {
  return { month, limit: budget ? inRupees(budget.limitInPaise) : defaultLimit, categories: (budget?.categories || []).map((row) => ({ category: row.category, limit: inRupees(row.limitInPaise) })) };
}

export const getSettings = asyncHandler(async (req, res) => {
  res.json({ success: true, ...publicProfile(await getProfile(req.user._id)) });
});
export const saveOpening = asyncHandler(async (req, res) => {
  const { amount, date } = req.body;
  const profile = await FinanceProfile.findOneAndUpdate({ user: req.user._id }, { $set: { openingBalanceInPaise: Math.round(amount * 100), openingDate: date } }, { upsert: true, returnDocument: "after", runValidators: true });
  res.json({ success: true, ...publicProfile(profile), message: "Opening balance saved" });
});
export const addCategory = asyncHandler(async (req, res) => {
  const { name, type } = req.body;
  const user = req.user._id;
  const field = type === "income" ? "incomeCategories" : "expenseCategories";
  const profile = await getProfile(user);
  if (categoryOptions(profile)[type].some((c) => c.toLowerCase() === name.toLowerCase())) throw new AppError("This category already exists", 409);
  if ((profile?.[field]?.length || 0) >= 50) throw new AppError("You can create up to 50 custom categories for each type", 400);
  const updated = await FinanceProfile.findOneAndUpdate({ user }, { $addToSet: { [field]: name } }, { upsert: true, returnDocument: "after", runValidators: true });
  res.status(201).json({ success: true, ...publicProfile(updated), message: "Category added" });
});
export const getBudget = asyncHandler(async (req, res) => {
  const month = parseMonth(req.params.month);
  const data = await FinanceBudget.findOne({ user: req.user._id, month }).lean();
  res.json({ success: true, budget: serializeBudget(data, month, req.user.monthlyBudget || 0) });
});
export const saveBudget = asyncHandler(async (req, res) => {
  const month = parseMonth(req.params.month);
  const options = categoryOptions(await getProfile(req.user._id));
  if (req.body.categories.some((row) => !options.expense.includes(row.category))) throw new AppError("Choose a valid expense category", 400);
  const budget = await FinanceBudget.findOneAndUpdate({ user: req.user._id, month }, { $set: { limitInPaise: Math.round(req.body.limit * 100), categories: req.body.categories.map(({ category, limit }) => ({ category, limitInPaise: Math.round(limit * 100) })) } }, { upsert: true, returnDocument: "after", runValidators: true });
  res.json({ success: true, message: "Budget saved", budget: serializeBudget(budget, month) });
});

export const getOverview = asyncHandler(async (req, res) => {
  const today = localDate();
  const month = parseMonth(req.query.month ?? today.slice(0, 7));
  if (month > today.slice(0, 7)) throw new AppError("Choose this month or an earlier month", 400);
  const user = req.user._id;
  const [profile, budget] = await Promise.all([getProfile(user), FinanceBudget.findOne({ user, month }).lean()]);
  const todayEnd = dayStart(addDays(today));
  const monthMatch = monthFilter(month, today);
  const allMatch = { user, date: { $lt: todayEnd } };
  const [aggregate, recent] = await Promise.all([
    Transaction.aggregate([
      { $match: allMatch },
      { $facet: {
        balance: [...(profile?.openingDate ? [{ $match: { date: { $gte: dayStart(profile.openingDate) } } }] : []), totalByType],
        month: [{ $match: monthMatch }, totalByType],
        today: [{ $match: { date: { $gte: dayStart(today) } } }, totalByType],
        trend: [{ $match: monthMatch }, { $group: { _id: { date: { $dateToString: { format: "%Y-%m-%d", date: "$date", timezone: TIMEZONE } }, type: "$type" }, amount: { $sum: "$amountInPaise" } } }, { $sort: { "_id.date": 1 } }],
        categories: [{ $match: monthMatch }, { $group: { _id: { type: "$type", category: "$category" }, amount: { $sum: "$amountInPaise" }, count: { $sum: 1 } } }, { $sort: { amount: -1 } }],
      } },
    ]),
    Transaction.find(allMatch).sort({ date: -1, _id: -1 }).limit(6),
  ]);
  const data = aggregate[0] || {};
  const balance = totals(data.balance);
  const monthly = totals(data.month);
  const daily = totals(data.today);
  const { first, after } = monthRange(month);
  const trend = [];
  for (let date = first; date < after && date <= today; date = addDays(date)) {
    const rows = (data.trend || []).filter((row) => row._id.date === date);
    trend.push({ date, income: inRupees(rows.find((row) => row._id.type === "income")?.amount), expense: inRupees(rows.find((row) => row._id.type === "expense")?.amount) });
  }
  const opening = profile?.openingDate ? profile.openingBalanceInPaise || 0 : 0;
  res.json({
    success: true, month, today, timezone: TIMEZONE,
    ...publicProfile(profile),
    balance: inRupees(opening + balance.income - balance.expense),
    monthIncome: inRupees(monthly.income), monthExpense: inRupees(monthly.expense), monthNet: inRupees(monthly.income - monthly.expense),
    monthCount: monthly.count, todayExpense: inRupees(daily.expense), todayIncome: inRupees(daily.income),
    trend, categoriesSummary: (data.categories || []).map((row) => ({ type: row._id.type, category: row._id.category, amount: inRupees(row.amount), count: row.count })),
    recent, budget: serializeBudget(budget, month, req.user.monthlyBudget || 0),
  });
});
