
import api from "./api";

export const authService = {
  async register(data) {
    const response = await api.post("/auth/register", data);
    return response.data;
  },

  async login(data) {
    const response = await api.post("/auth/login", data);
    return response.data;
  },

  async logout() {
    const response = await api.post("/auth/logout");
    return response.data;
  },

  async getMe() {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await api.get("/auth/me", {
          timeout: 75000,
        });

        if (
          response.data?.success !== true ||
          !response.data?.user?.id
        ) {
          throw new Error("Authentication service unavailable");
        }

        return response.data;
      } catch (error) {
        const status = error.response?.status;

        const retryable =
          !status ||
          status === 408 ||
          status >= 500;

        if (!retryable || attempt === 1) {
          throw error;
        }

        await new Promise((resolve) =>
          setTimeout(resolve, 1500)
        );
      }
    }
  },

  async logoutAll() {
    const response = await api.post("/auth/logout-all");
    return response.data;
  },


  
async googleLogin(credential) {
  const response = await api.post("/auth/google", {
    credential,
  });

  return response.data;
},

async updateProfile(data) {
  const response = await api.patch(
    "/auth/profile",
    data
  );

  return response.data;
},

async updateReportPreference(enabled) {
  const response = await api.patch(
    "/auth/report-preference",
    { enabled }
  );

  return response.data;
},

async linkGoogleAccount(data) {
  const response = await api.post(
    "/auth/link-google",
    data
  );

  

  return response.data;
},

async forgotPassword(email) {
  const response = await api.post(
    "/auth/forgot-password",
    { email }
  );

  return response.data;
},

async resetPassword(data) {
  const response = await api.post(
    "/auth/reset-password",
    data
  );

  return response.data;
},

};




