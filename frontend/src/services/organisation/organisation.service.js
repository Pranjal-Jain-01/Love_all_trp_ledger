// Organisation Service - Frontend service for organisation management
// Mirrors backend/services/organisation.service.js (if exists) or controllers

import apiClient from '../api.js';

export const organisationService = {
  // List organisations
  async list(params = {}) {
    return apiClient.get('/organisations', params);
  },

  // Get the authenticated user's own organisation without requesting the admin list.
  async getMine() {
    return apiClient.get('/organisations/me');
  },

  // Get organisation by ID
  async getById(id) {
    return apiClient.get(`/organisations/${id}`);
  },

  // Create organisation
  async create(data) {
    return apiClient.post('/organisations', data);
  },

  // Update organisation
  async update(id, data) {
    return apiClient.put(`/organisations/${id}`, data);
  },

  // Delete organisation
  async delete(id) {
    return apiClient.delete(`/organisations/${id}`);
  },

  // Get organisation members
  async getMembers(orgId, params = {}) {
    return apiClient.get(`/organisations/${orgId}/members`, params);
  },

  // Add member to organisation
  async addMember(orgId, data) {
    return apiClient.post(`/organisations/${orgId}/members`, data);
  },

  // Update member role
  async updateMember(orgId, memberId, data) {
    return apiClient.patch(`/organisations/${orgId}/members/${memberId}`, data);
  },

  // Remove member
  async removeMember(orgId, memberId) {
    return apiClient.delete(`/organisations/${orgId}/members/${memberId}`);
  },

  // Get organisation settings
  async getSettings(orgId) {
    return apiClient.get(`/organisations/${orgId}/settings`);
  },

  // Update organisation settings
  async updateSettings(orgId, data) {
    return apiClient.patch(`/organisations/${orgId}/settings`, data);
  },

  // Invite user to organisation
  async inviteUser(orgId, email, role) {
    return apiClient.post(`/organisations/${orgId}/invite`, { email, role });
  },

  // Accept invitation
  async acceptInvitation(token) {
    return apiClient.post('/organisations/invitations/accept', { token });
  },
};

export default organisationService;
