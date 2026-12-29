import api from "./api";
export const financeService = {
  async overview(month, signal) {
    return (await api.get("/finance/overview", { params: month ? { month } : {}, signal })).data;
  },
  async settings(signal) {
    return (await api.get("/finance/settings", { signal })).data;
  },
  async saveOpening(amount, date) {
    return (await api.put("/finance/opening-balance", { amount, date })).data;
  },
  async addCategory(type, name) {
    return (await api.post("/finance/categories", { type, name })).data;
  },
  async saveBudget(month, limit, categories) {
    return (await api.put(`/finance/budgets/${month}`, { limit, categories })).data;
  },
};
