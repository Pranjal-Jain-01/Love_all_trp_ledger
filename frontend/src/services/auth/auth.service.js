// Auth Service - Frontend service for authentication
// Mirrors backend/services/auth.service.js

import apiClient from '../api.js';

export const authService = {
  // Login user
  async login(credentials) {
    const response = await apiClient.post('/auth/login', credentials);
    if (response.accessToken) {
      apiClient.setAuthToken(response.accessToken);
      if (response.refreshToken) {
        localStorage.setItem('refreshToken', response.refreshToken);
      }
    }
    return response;
  },

  // Login NGO / field worker via organisation code (ngoid)
  async loginNgo(credentials) {
    const response = await apiClient.post('/auth/loginNgo', credentials);
    if (response.accessToken) {
      apiClient.setAuthToken(response.accessToken);
      if (response.refreshToken) {
        localStorage.setItem('refreshToken', response.refreshToken);
      }
    }
    return response;
  },

  // Register user
  async register(userData) {
    return apiClient.post('/auth/register', userData);
  },

  // Logout user
  async logout() {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      this.clearLocalSession();
    }
  },

  clearLocalSession() {
    apiClient.setAuthToken(null);
    localStorage.removeItem('refreshToken');
  },

  // Get current user profile
  async getProfile() {
    return apiClient.get('/auth/profile');
  },

  // Update profile
  async updateProfile(data) {
    return apiClient.patch('/auth/profile', data);
  },

  // Change password
  async changePassword(data) {
    return apiClient.post('/auth/change-password', data);
  },

  // Forgot password
  async forgotPassword(email) {
    return apiClient.post('/auth/forgot-password', { email });
  },

  // Reset password
  async resetPassword(token, password) {
    return apiClient.post('/auth/reset-password', { token, password });
  },

  // Verify email
  async verifyEmail(token) {
    return apiClient.post('/auth/verify-email', { token });
  },

  // Resend verification email
  async resendVerification() {
    return apiClient.post('/auth/resend-verification');
  },

  // Refresh token
  async refreshToken() {
    const refreshed = await apiClient.refreshToken();
    if (!refreshed) throw new Error('Session expired. Please sign in again.');
    return true;
  },

  // Check if authenticated
  isAuthenticated() {
    return !!apiClient.getAuthToken();
  },

  // Get stored token
  getToken() {
    return apiClient.getAuthToken();
  },
};

export default authService;
