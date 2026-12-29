import api from "./api";

export const dailyItemsService = {
  async getStores(signal) {
    const response = await api.get(
      "/daily-items/stores",
      { signal }
    );

    return response.data;
  },

  async createStore(name) {
    const response = await api.post(
      "/daily-items/stores",
      { name }
    );

    return response.data;
  },

  async getStore(storeId, date, page = 1, signal) {
    const response = await api.get(
      `/daily-items/stores/${storeId}`,
      {
        params: { date, page },
        signal,
      }
    );

    return response.data;
  },

  async saveItems(storeId, date, text) {
    const response = await api.put(
      `/daily-items/stores/${storeId}/days/${date}`,
      { text }
    );

    return response.data;
  },

  async recordPayment(storeId, data) {
    const response = await api.post(
      `/daily-items/stores/${storeId}/payments`,
      data
    );

    return response.data;
  },

  async deleteEntry(storeId, entryId) {
    const response = await api.delete(
      `/daily-items/stores/${storeId}/entries/${entryId}`
    );

    return response.data;
  },
};