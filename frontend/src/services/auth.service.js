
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
    const response = await api.get("/auth/me");
    return response.data;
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




