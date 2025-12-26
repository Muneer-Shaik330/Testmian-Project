import api from './api';

// Auth Service - Handles all authentication related API calls

/**
 * Login user with email and password
 * @param {Object} credentials - User credentials
 * @param {string} credentials.email - User email
 * @param {string} credentials.password - User password
 * @returns {Promise<Object>} Response containing JWT token
 */
export const loginUser = async (credentials) => {
  try {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Login failed');
  }
};

/**
 * Accept invite and set password
 * @param {Object} inviteData - Invite acceptance data
 * @param {string} inviteData.email - User email
 * @param {string} inviteData.password - User password
 * @returns {Promise<Object>} Response containing message and token
 */
export const acceptInvite = async (inviteData) => {
  try {
    const response = await api.post('/auth/accept-invite', inviteData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Invite acceptance failed');
  }
};

/**
 * Reset password with magic token
 * @param {Object} resetData - Password reset data
 * @param {string} resetData.magicToken - Magic token for password reset
 * @param {string} resetData.newPassword - New password
 * @returns {Promise<string>} Success message
 */
export const resetPassword = async (resetData) => {
  try {
    const response = await api.post('/auth/reset-password', resetData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Password reset failed');
  }
};

/**
 * Request password reset link
 * @param {Object} requestData - Password reset request data
 * @param {string} requestData.email - User email
 * @returns {Promise<Object>} Response containing request ID
 */
export const requestPasswordReset = async (requestData) => {
  try {
    const response = await api.post('/auth/request-password-reset', requestData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Password reset request failed');
  }
};

/**
 * Validate magic link token (query parameter version)
 * @param {string} token - Magic link token
 * @returns {Promise<Object>} Response indicating if token is valid
 */
export const validateMagicLink = async (token) => {
  try {
    const response = await api.get(`/auth/validate-magic-link?token=${encodeURIComponent(token)}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.response?.data?.error || 'Magic link validation failed');
  }
};

/**
 * Activate admin account with magic link
 * @param {Object} activateData - Account activation data
 * @param {string} activateData.token - Magic link token
 * @param {string} activateData.password - New password
 * @returns {Promise<Object>} Response containing activation message
 */
export const activateAdmin = async (activateData) => {
  try {
    const response = await api.post('/auth/magic-link/activate', activateData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Admin activation failed');
  }
};

/**
 * Reset password using magic link
 * @param {Object} resetData - Password reset data
 * @param {string} resetData.token - Magic link token
 * @param {string} resetData.newPassword - New password
 * @returns {Promise<Object>} Response containing success message
 */
export const magicLinkResetPassword = async (resetData) => {
  try {
    const response = await api.post('/auth/magic-link/reset-password', resetData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Password reset failed');
  }
};

/**
 * Validate current session and get user details
 * @returns {Promise<Object>} Response containing session details
 */
export const validateSession = async () => {
  try {
    const response = await api.get('/auth/session');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Session validation failed');
  }
};

/**
 * Update candidate name
 * @param {Object} nameData - Name update data
 * @param {number} nameData.candidateId - Candidate ID
 * @param {string} nameData.fullName - Full name
 * @returns {Promise<Object>} Response containing success message
 */
export const updateCandidateName = async (nameData) => {
  try {
    const response = await api.post('/auth/update-name', nameData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || error.response?.data?.message || 'Failed to update name');
  }
};

