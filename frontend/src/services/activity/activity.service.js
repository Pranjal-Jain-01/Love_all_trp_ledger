// Activity Service - Frontend service for activity logging
// Mirrors backend/services/activity.service.js

import apiClient from '../api.js';

export const activityService = {
  // List activities
  async list(params = {}) {
    return apiClient.get('/activities', params);
  },

  // Get activity by ID
  async getById(id) {
    return apiClient.get(`/activities/${id}`);
  },

  // Create activity log
  async create(data) {
    return apiClient.post('/activities', data);
  },

  // Update activity
  async update(id, data) {
    return apiClient.put(`/activities/${id}`, data);
  },

  // Delete activity
  async delete(id) {
    return apiClient.delete(`/activities/${id}`);
  },

  // Get activity feed
  async getFeed(params = {}) {
    return apiClient.get('/activities/feed', params);
  },

  // Get user activities
  async getUserActivities(userId, params = {}) {
    return apiClient.get(`/activities/user/${userId}`, params);
  },

  // Get organisation activities
  async getOrganisationActivities(orgId, params = {}) {
    return apiClient.get(`/activities/organisation/${orgId}`, params);
  },

  // Bulk create activities
  async bulkCreate(activities) {
    return apiClient.post('/activities/bulk', { activities });
  },
};

export default activityService;