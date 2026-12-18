// Disbursement Service - Frontend service for disbursement management
// Mirrors backend/services/disbursement.service.js

import apiClient from '../api.js';

export const disbursementService = {
  // List disbursements
  async list(params = {}) {
    return apiClient.get('/disbursements', params);
  },

  // Get disbursement by ID
  async getById(id) {
    return apiClient.get(`/disbursements/${id}`);
  },

  // Create disbursement
  async create(data) {
    return apiClient.post('/disbursements', data);
  },

  // Update disbursement
  async update(id, data) {
    return apiClient.put(`/disbursements/${id}`, data);
  },

  // Delete disbursement
  async delete(id) {
    return apiClient.delete(`/disbursements/${id}`);
  },

  // Process disbursement
  async process(id) {
    return apiClient.post(`/disbursements/${id}/process`);
  },

  // Schedule disbursement
  async schedule(id, scheduleData) {
    return apiClient.post(`/disbursements/${id}/schedule`, scheduleData);
  },

  // Cancel disbursement
  async cancel(id, reason) {
    return apiClient.post(`/disbursements/${id}/cancel`, { reason });
  },

  // Get disbursement schedule
  async getSchedule(params = {}) {
    return apiClient.get('/disbursements/schedule', params);
  },

  // Get disbursement history
  async getHistory(id) {
    return apiClient.get(`/disbursements/${id}/history`);
  },

  // Export disbursements
  async export(params = {}) {
    return apiClient.get('/disbursements/export', params);
  },
};

export default disbursementService;