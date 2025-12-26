import api from './api';

// Difficulty Service - Handles all difficulty-related API calls

/**
 * Get all difficulties (Admin/SuperAdmin only)
 * @returns {Promise<Array>} Array of difficulties
 */
export const getDifficulties = async () => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.get('/difficulties');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch difficulties');
  }
};

// Example usage:
// const res = await difficultyService.getDifficulties();