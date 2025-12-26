import api from './api';

// User Service - Handles all user-related API calls

/**
 * Create a new candidate
 * @param {Object} candidateData - Candidate creation data
 * @param {string} candidateData.email - Candidate email
 * @param {string} candidateData.fullName - Candidate full name
 * @returns {Promise<Object>} Response containing success message
 */
export const createCandidate = async (candidateData) => {
  try {
    const response = await api.post('/candidates/create', candidateData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Candidate creation failed');
  }
};

// Note: Candidate-related APIs have been moved to candidateService.js
// Use getAllCandidates, deleteCandidate, restoreCandidate from candidateService.js instead

/**
 * Invite an admin user (SuperAdmin only)
 * @param {Object} inviteData - Admin invitation data
 * @param {string} inviteData.email - Admin email
 * @param {string} inviteData.fullName - Admin full name
 * @returns {Promise<Object>} Response containing magic link
 */
export const inviteAdmin = async (inviteData) => {
  try {
    const response = await api.post('/super-admin/invite-admin', inviteData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Admin invitation failed');
  }
};

/**
 * Delete an admin user (SuperAdmin only)
 * @param {string} adminId - Admin user ID
 * @returns {Promise<string>} Success message
 */
export const deleteAdmin = async (adminId) => {
  try {
    const response = await api.delete(`/super-admin/delete-admin/${adminId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Admin deletion failed');
  }
};

/**
 * Restore a deleted admin user (SuperAdmin only)
 * @param {string} adminId - Admin user ID
 * @returns {Promise<string>} Success message
 */
export const restoreAdmin = async (adminId) => {
  try {
    const response = await api.put(`/super-admin/restore-admin/${adminId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Admin restoration failed');
  }
};

/**
 * Send forgot password link to admin (SuperAdmin only)
 * @param {Object} requestData - Forgot password request data
 * @param {string} requestData.adminEmail - Admin email
 * @returns {Promise<Object>} Response containing magic token
 */
export const sendAdminForgotLink = async (requestData) => {
  try {
    const response = await api.post('/super-admin/send-admin-forgot-link', requestData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to send forgot password link');
  }
};

// Example usage:
// const res = await userService.createCandidate({ email: 'candidate@example.com', fullName: 'John Doe' });
// const res = await userService.getUserRole('123');