import FinanceProfile from "../models/FinanceProfile.js";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../constants/transaction.constants.js";

export function categoryOptions(profile) {
  return {
    income: [...new Set([...INCOME_CATEGORIES, ...(profile?.incomeCategories || [])])],
    expense: [...new Set([...EXPENSE_CATEGORIES, ...(profile?.expenseCategories || [])])],
  };
}
export async function categoriesFor(userId) {
  const profile = await FinanceProfile.findOne({ user: userId }).select("incomeCategories expenseCategories").lean();
  return categoryOptions(profile);
}
