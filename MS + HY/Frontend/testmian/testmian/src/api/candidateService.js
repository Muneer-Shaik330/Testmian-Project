import api from './api';

/**
 * Get all candidates from the backend API
 * @param {boolean} includeDeleted - Whether to include deleted candidates
 * @returns {Promise<Array>} Array of candidate objects
 */
export const getAllCandidates = async (includeDeleted = false) => {
  try {
    const response = await api.get('/candidates', {
      params: includeDeleted ? { includeDeleted: true } : {}
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch candidates');
  }
};

/**
 * Delete a candidate (soft delete) - SUPERADMIN only
 * @param {string|number} candidateId - Candidate ID
 * @returns {Promise<Object>} Response object with success, message, and candidateId
 */
export const deleteCandidate = async (candidateId) => {
  try {
    const response = await api.delete(`/candidates/${candidateId}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Candidate deletion failed';
    throw new Error(errorMessage);
  }
};

/**
 * Restore a deleted candidate - SUPERADMIN only
 * @param {string|number} candidateId - Candidate ID
 * @returns {Promise<Object>} Response object with success, message, and candidateId
 */
export const restoreCandidate = async (candidateId) => {
  try {
    const response = await api.put(`/candidates/${candidateId}/restore`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Candidate restoration failed';
    throw new Error(errorMessage);
  }
};

/**
 * Batch delete multiple candidates - SUPERADMIN only
 * @param {Array<number|string>} candidateIds - Array of candidate IDs to delete
 * @returns {Promise<Object>} Response object with success, message, successCount, failureCount, and errors
 */
export const batchDeleteCandidates = async (candidateIds) => {
  try {
    const response = await api.delete('/candidates/batch-delete', {
      data: { candidateIds }
    });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Batch candidate deletion failed';
    throw new Error(errorMessage);
  }
};