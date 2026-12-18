// Assignment Service - Frontend service for assignment management
// Mirrors backend/services/assignment.service.js

import apiClient from '../api.js';

export const assignmentService = {
  // List assignments
  async list(params = {}) {
    return apiClient.get('/assignments', params);
  },

  // Get assignment by ID
  async getById(id) {
    return apiClient.get(`/assignments/${id}`);
  },

  // Create assignment
  async create(data) {
    return apiClient.post('/assignments', data);
  },

  // Update assignment
  async update(id, data) {
    return apiClient.put(`/assignments/${id}`, data);
  },

  // Delete assignment
  async delete(id) {
    return apiClient.delete(`/assignments/${id}`);
  },

  // Assign to user
  async assign(id, userId, role) {
    return apiClient.post(`/assignments/${id}/assign`, { userId, role });
  },

  // Unassign user
  async unassign(id, userId) {
    return apiClient.delete(`/assignments/${id}/assign/${userId}`);
  },

  // Submit assignment
  async submit(id, data) {
    return apiClient.post(`/assignments/${id}/submit`, data);
  },

  // Review assignment
  async review(id, data) {
    return apiClient.post(`/assignments/${id}/review`, data);
  },

  // Get assignment submissions
  async getSubmissions(id, params = {}) {
    return apiClient.get(`/assignments/${id}/submissions`, params);
  },
};

export default assignmentService;