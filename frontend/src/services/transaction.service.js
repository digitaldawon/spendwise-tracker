
import api from "./api";

export const transactionService = {
  async getAll(params = {}) {
    const response = await api.get("/transactions", {
      params,
    });

    return response.data;
  },

  async getById(id) {
    const response = await api.get(
      `/transactions/${id}`
    );

    return response.data;
  },

  async create(data) {
    const response = await api.post(
      "/transactions",
      data
    );

    return response.data;
  },

  async update(id, data) {
    const response = await api.patch(
      `/transactions/${id}`,
      data
    );

    return response.data;
  },

  async remove(id) {
    const response = await api.delete(
      `/transactions/${id}`
    );

    return response.data;
  },

  async getOptions() {
    const response = await api.get(
      "/transactions/options"
    );

    return response.data;
  },
};
