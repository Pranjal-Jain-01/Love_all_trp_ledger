// Attestation Service - Frontend service for attestation management
// Mirrors backend/services/attestation.service.js

import apiClient from '../api.js';

export const attestationService = {
  // List attestations
  async list(params = {}) {
    return apiClient.get('/attestations', params);
  },

  // Get attestation by ID
  async getById(id) {
    return apiClient.get(`/attestations/${id}`);
  },

  // Create attestation
  async create(data) {
    return apiClient.post('/attestations', data);
  },

  // Update attestation
  async update(id, data) {
    return apiClient.put(`/attestations/${id}`, data);
  },

  // Delete attestation
  async delete(id) {
    return apiClient.delete(`/attestations/${id}`);
  },

  // Verify attestation
  async verify(id, data) {
    return apiClient.post(`/attestations/${id}/verify`, data);
  },

  // Reject attestation
  async reject(id, reason) {
    return apiClient.post(`/attestations/${id}/reject`, { reason });
  },

  // Get attestation history
  async getHistory(id) {
    return apiClient.get(`/attestations/${id}/history`);
  },

  // Get pending attestations
  async getPending(params = {}) {
    return apiClient.get('/attestations/pending', params);
  },
};

export default attestationService;