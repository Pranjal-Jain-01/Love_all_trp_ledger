// Compliance Service - Frontend service for compliance management
// Mirrors backend/services/compliance.service.js

import apiClient from '../api.js';

export const complianceService = {
  // List compliance records
  async list(params = {}) {
    return apiClient.get('/compliance', params);
  },

  // Get compliance by ID
  async getById(id) {
    return apiClient.get(`/compliance/${id}`);
  },

  // Create compliance record
  async create(data) {
    return apiClient.post('/compliance', data);
  },

  // Update compliance record
  async update(id, data) {
    return apiClient.put(`/compliance/${id}`, data);
  },

  // Delete compliance record
  async delete(id) {
    return apiClient.delete(`/compliance/${id}`);
  },

  // Get compliance dashboard
  async getDashboard(params = {}) {
    return apiClient.get('/compliance/dashboard', params);
  },

  // Generate compliance report
  async generateReport(reportType, params = {}) {
    return apiClient.post('/compliance/reports', { reportType, ...params });
  },

  // Get audit trail
  async getAuditTrail(params = {}) {
    return apiClient.get('/compliance/audit', params);
  },

  // Check compliance status
  async checkStatus(entityType, entityId) {
    return apiClient.get(`/compliance/status/${entityType}/${entityId}`);
  },
};

export default complianceService;