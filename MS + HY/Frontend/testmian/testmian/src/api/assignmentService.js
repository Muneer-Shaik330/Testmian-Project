import api from './api';

// Assignment Service - Handles all assignment-related API calls

/**
 * Create a new assignment (Public)
 * @param {Object} assignmentData - Assignment data
 * @param {string} assignmentData.quizId - Quiz ID
 * @param {string} assignmentData.candidateId - Candidate ID
 * @param {string} assignmentData.assignedBy - User ID who assigned
 * @returns {Promise<Object>} Response containing assignment ID
 */
export const createAssignment = async (assignmentData) => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.post('/assignments', assignmentData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Assignment creation failed');
  }
};

/**
 * Get assignments by candidate ID (Public)
 * @param {string} candidateId - Candidate ID
 * @returns {Promise<Array>} Array of assignments
 */
export const getAssignmentsByCandidateId = async (candidateId) => {
  try {
    if (!candidateId) {
      throw new Error('Candidate ID is required');
    }
    const response = await api.get(`/assignments/candidate/${candidateId}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      // Server responded with error
      throw new Error(error.response?.data?.message || error.response?.data?.error || 'Failed to fetch assignments by candidate ID');
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('Network error: Unable to reach the server. Please check your connection and ensure the quiz service is running.');
    } else {
      // Error in request setup
      throw new Error(error.message || 'Failed to fetch assignments by candidate ID');
    }
  }
};

/**
 * Get assignment by ID (Public)
 * @param {string} assignmentId - Assignment ID
 * @returns {Promise<Object>} Assignment object
 */
export const getAssignmentById = async (assignmentId) => {
  try {
    const response = await api.get(`/assignments/${assignmentId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch assignment');
  }
};

/**
 * Delete an assignment (Public)
 * @param {string} assignmentId - Assignment ID
 * @param {Object} deleteData - Delete data
 * @param {string} deleteData.deletedBy - User ID who deleted
 * @returns {Promise} 204 NO CONTENT
 */
export const deleteAssignment = async (assignmentId, deleteData) => {
  try {
    const response = await api.delete(`/assignments/${assignmentId}`, { data: deleteData });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Assignment deletion failed');
  }
};

/**
 * Restore a deleted assignment (Public)
 * @param {string} assignmentId - Assignment ID
 * @param {Object} restoreData - Restore data
 * @param {string} restoreData.restoredBy - User ID who restored
 * @returns {Promise<Object>} Response containing assignment ID and restored status
 */
export const restoreAssignment = async (assignmentId, restoreData) => {
  try {
    const response = await api.patch(`/assignments/${assignmentId}/restore`, restoreData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Assignment restoration failed');
  }
};

/**
 * Assign quiz to candidate by email (creates candidate if doesn't exist)
 * @param {string} quizId - Quiz ID
 * @param {string} candidateEmail - Candidate email address
 * @param {number} assignedBy - User ID who assigned
 * @param {string} startTime - Start time in ISO format (yyyy-MM-ddTHH:mm:ss)
 * @param {string} endTime - End time in ISO format (yyyy-MM-ddTHH:mm:ss)
 * @returns {Promise<Object>} Response containing assignment ID
 */
export const assignQuizToCandidateByEmail = async (quizId, candidateEmail, assignedBy, startTime, endTime) => {
  try {
    let url = `/assignments/assign-by-email?quizId=${quizId}&candidateEmail=${encodeURIComponent(candidateEmail)}&assignedBy=${assignedBy}`;
    if (startTime) {
      url += `&startTime=${encodeURIComponent(startTime)}`;
    }
    if (endTime) {
      url += `&endTime=${encodeURIComponent(endTime)}`;
    }
    const response = await api.post(url);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.response?.data?.error || 'Failed to assign quiz to candidate');
  }
};

/**
 * Update assignment
 * @param {string} assignmentId - Assignment ID
 * @param {Object} updateData - Update data with startTime, endTime, updatedBy
 * @returns {Promise<Object>} Updated assignment
 */
export const updateAssignment = async (assignmentId, updateData) => {
  try {
    const response = await api.put(`/assignments/${assignmentId}`, updateData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.response?.data?.error || 'Failed to update assignment');
  }
};

// Example usage:
// const res = await assignmentService.createAssignment({ quizId: '1', candidateId: '5', assignedBy: '1' });
// const res = await assignmentService.getAssignmentsByQuizId('1');