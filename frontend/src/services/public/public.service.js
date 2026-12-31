// Public Service - Frontend service for public-facing features
// Mirrors backend/services/public.service.js (or public controller)

import apiClient from '../api.js';

export const publicService = {
  // Get public programmes
  async getProgrammes(params = {}) {
    return apiClient.get('/public/programmes', params);
  },

  // Get programme details (public)
  async getProgramme(id) {
    return apiClient.get(`/public/programmes/${id}`);
  },

  // Get public grants
  async getGrants(params = {}) {
    return apiClient.get('/public/grants', params);
  },

  // Get grant details (public)
  async getGrant(id) {
    return apiClient.get(`/public/grants/${id}`);
  },

  // Submit contact form
  async submitContact(data) {
    return apiClient.post('/public/contact', data);
  },

  // Subscribe to newsletter
  async subscribeNewsletter(email) {
    return apiClient.post('/public/newsletter/subscribe', { email });
  },

  // Get public statistics
  async getStats() {
    return apiClient.get('/public/stats');
  },

  async getTransparencyTotals() {
    return apiClient.get('/public/transparency-totals');
  },

  // Get public activities (ledger entries)
  async getActivities(params = {}) {
    return apiClient.get('/public/activities', params);
  },

  // Public aggregate of supervisor-approved, attributed meal records.
  async getVerifiedMealImpact() {
    return apiClient.get('/prototype-ledger/meal-records/verified-impact');
  },

  // Search public content
  async search(query, params = {}) {
    return apiClient.get('/public/search', { q: query, ...params });
  },
};

export default publicService;
