// Contribution Service - Frontend service for contribution management
// Mirrors backend/services/contribution.service.js

import apiClient from '../api.js';

export const contributionService = {
  // List contributions
  async list(params = {}) {
    return apiClient.get('/contributions', params);
  },

  // Get contribution by ID
  async getById(id) {
    return apiClient.get(`/contributions/${id}`);
  },

  // Create contribution
  async create(data) {
    return apiClient.post('/contributions', data);
  },

  // Update contribution
  async update(id, data) {
    return apiClient.put(`/contributions/${id}`, data);
  },

  // Delete contribution
  async delete(id) {
    return apiClient.delete(`/contributions/${id}`);
  },

  // Submit contribution for review
  async submit(id) {
    return apiClient.post(`/contributions/${id}/submit`);
  },

  // Approve contribution
  async approve(id, data = {}) {
    return apiClient.post(`/contributions/${id}/approve`, data);
  },

  // Reject contribution
  async reject(id, reason) {
    return apiClient.post(`/contributions/${id}/reject`, { reason });
  },

  // Get contribution history
  async getHistory(id) {
    return apiClient.get(`/contributions/${id}/history`);
  },

  // Get contribution documents
  async getDocuments(id) {
    return apiClient.get(`/contributions/${id}/documents`);
  },

  // Add document to contribution
  async addDocument(id, documentId) {
    return apiClient.post(`/contributions/${id}/documents`, { documentId });
  },

  // Remove document from contribution
  async removeDocument(id, documentId) {
    return apiClient.delete(`/contributions/${id}/documents/${documentId}`);
  },
};

export default contributionService;