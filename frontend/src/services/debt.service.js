import api from "./api";

export const debtService = {
  async getAll() {
    return (await api.get("/debts")).data;
  },

  async getById(id) {
    return (await api.get(`/debts/${id}`)).data;
  },

  async create(data) {
    return (await api.post("/debts", data)).data;
  },

  async update(id, data) {
    return (await api.patch(`/debts/${id}`, data)).data;
  },

  async remove(id) {
    return (await api.delete(`/debts/${id}`)).data;
  },

  async recordPayment(id, data) {
    return (
      await api.post(`/debts/${id}/payments`, data)
    ).data;
  },

  async updatePayment(id, paymentId, data) {
    return (
      await api.patch(
        `/debts/${id}/payments/${paymentId}`,
        data
      )
    ).data;
  },

  async removePayment(id, paymentId) {
    return (
      await api.delete(`/debts/${id}/payments/${paymentId}`)
    ).data;
  },

  async settle(id, data) {
    return (
      await api.post(`/debts/${id}/settle`, data)
    ).data;
  },
};