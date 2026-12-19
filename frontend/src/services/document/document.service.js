// Document Service - Frontend service for document management
// Mirrors backend/services/document.service.js

import apiClient from '../api.js';

export const documentService = {
  // List documents
  async list(params = {}) {
    return apiClient.get('/documents', params);
  },

  // Get document by ID
  async getById(id) {
    return apiClient.get(`/documents/${id}`);
  },

  // Create document
  async create(data) {
    return apiClient.post('/documents', data);
  },

  // Update document
  async update(id, data) {
    return apiClient.put(`/documents/${id}`, data);
  },

  // Delete document
  async delete(id) {
    return apiClient.delete(`/documents/${id}`);
  },

  // Upload document file
  async upload(file, metadata, onProgress) {
    return apiClient.upload('/documents/upload', file, metadata, onProgress);
  },

  // Download document
  async download(id) {
    const response = await fetch(`${apiClient.baseURL}/documents/${id}/download`, {
      headers: apiClient.getHeaders(),
    });
    return response.blob();
  },

  // Get document versions
  async getVersions(id) {
    return apiClient.get(`/documents/${id}/versions`);
  },

  // Restore document version
  async restoreVersion(id, versionId) {
    return apiClient.post(`/documents/${id}/versions/${versionId}/restore`);
  },

  // Share document
  async share(id, data) {
    return apiClient.post(`/documents/${id}/share`, data);
  },

  // Get document activity
  async getActivity(id, params = {}) {
    return apiClient.get(`/documents/${id}/activity`, params);
  },
};

export default documentService;