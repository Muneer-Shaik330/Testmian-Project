import api from './api';

/**
 * Get user profile details by user ID
 * @param {number} userId - User ID from JWT token
 * @returns {Promise<Object>} User profile data
 */
export const getUserProfile = async (userId) => {
  try {
    const response = await api.get(`/auth/user/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Failed to fetch user profile:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch user profile');
  }
};