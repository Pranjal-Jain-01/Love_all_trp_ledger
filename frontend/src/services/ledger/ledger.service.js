// Ledger Service - Frontend service for ledger management
// Mirrors backend/services/ledger.service.js

import apiClient from '../api.js';

export const ledgerService = {
  // List ledger entries
  async list(params = {}) {
    return apiClient.get('/ledger', params);
  },

  // Get ledger entry by ID
  async getById(id) {
    return apiClient.get(`/ledger/${id}`);
  },

  // Create ledger entry
  async create(data) {
    return apiClient.post('/ledger', data);
  },

  // Update ledger entry
  async update(id, data) {
    return apiClient.put(`/ledger/${id}`, data);
  },

  // Delete ledger entry
  async delete(id) {
    return apiClient.delete(`/ledger/${id}`);
  },

  // Get ledger summary
  async getSummary(params = {}) {
    return apiClient.get('/ledger/summary', params);
  },

  // Export ledger
  async export(params = {}) {
    return apiClient.get('/ledger/export', params);
  },

  // Get account balance
  async getBalance(accountId, params = {}) {
    return apiClient.get(`/ledger/accounts/${accountId}/balance`, params);
  },

  // Get transaction history
  async getTransactions(accountId, params = {}) {
    return apiClient.get(`/ledger/accounts/${accountId}/transactions`, params);
  },

  // Reconcile ledger
  async reconcile(data) {
    return apiClient.post('/ledger/reconcile', data);
  },
};

export default ledgerService;