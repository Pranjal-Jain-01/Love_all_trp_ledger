import apiClient from "../api.js";

export const poolExpensePublicService = {
  async getTraceability(params = {}) {
    return apiClient.get("/pool-expenses/public", params);
  },

  async getActivities(params = {}) {
    return apiClient.get("/public/activities", params);
  },
};

export default poolExpensePublicService;
