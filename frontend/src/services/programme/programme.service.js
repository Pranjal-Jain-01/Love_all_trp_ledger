// Programme Service - Frontend service for programme management
// Mirrors backend/services/programme.service.js

import apiClient from '../api.js';

export const programmeService = {
  // List programmes
  async list(params = {}) {
    return apiClient.get('/programmes', params);
  },

  // Get programme by ID
  async getById(id) {
    return apiClient.get(`/programmes/${id}`);
  },

  // Create programme
  async create(data) {
    return apiClient.post('/programmes', data);
  },

  // Update programme
  async update(id, data) {
    return apiClient.put(`/programmes/${id}`, data);
  },

  // Delete programme
  async delete(id) {
    return apiClient.delete(`/programmes/${id}`);
  },

  // Publish programme
  async publish(id) {
    return apiClient.post(`/programmes/${id}/publish`);
  },

  // Archive programme
  async archive(id) {
    return apiClient.post(`/programmes/${id}/archive`);
  },

  // Get programme applications
  async getApplications(programmeId, params = {}) {
    return apiClient.get(`/programmes/${programmeId}/applications`, params);
  },

  // Get programme statistics
  async getStats(id) {
    return apiClient.get(`/programmes/${id}/stats`);
  },

  // Duplicate programme
  async duplicate(id, data = {}) {
    return apiClient.post(`/programmes/${id}/duplicate`, data);
  },
};

export default programmeService;