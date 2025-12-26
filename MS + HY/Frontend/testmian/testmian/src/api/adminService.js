import api from './api';

/**
 * Get all admins from the backend API
 * @param {boolean} includeDeleted - Whether to include deleted admins
 * @returns {Promise<Array>} Array of admin objects
 */
export const getAllAdmins = async (includeDeleted = false) => {
  try {
    const response = await api.get('/super-admin/admins', {
      params: includeDeleted ? { includeDeleted: true } : {}
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch admins');
  }
};