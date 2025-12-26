import api from './api';

// Quiz Service - Handles all quiz-related API calls

/**
 * Get all quizzes (Public)
 * @param {boolean} includeDeleted - Whether to include deleted quizzes
 * @returns {Promise<Array>} Array of quizzes
 */
export const getQuizzes = async (includeDeleted = false, forAssignment = false) => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const params = {};
    if (includeDeleted) {
      params.includeDeleted = true;
    }
    if (forAssignment) {
      params.forAssignment = true;
    }
    const response = await api.get('/quizzes', { params });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch quizzes');
  }
};

/**
 * Get quiz by ID (Public)
 * @param {string} id - Quiz ID
 * @returns {Promise<Object>} Quiz object
 */
export const getQuizById = async (id) => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.get(`/quizzes/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch quiz');
  }
};

/**
 * Check if quiz has deleted questions (deprecated - kept for backward compatibility)
 * @param {string|number} id - Quiz ID
 * @returns {Promise<Object>} Object with hasArchivedQuestions, archivedQuestionIds, and count
 * @deprecated This function checks for deleted questions, not archived. Use deletedAt field instead.
 */
export const checkArchivedQuestions = async (id) => {
  try {
    const response = await api.get(`/quizzes/${id}/archived-questions`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to check deleted questions');
  }
};

/**
 * Validate magic link token for quiz assignment
 * @param {string} token - Magic link token
 * @returns {Promise<Object>} Response indicating if token is valid
 */
export const validateQuizAssignmentMagicLink = async (token) => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.get(`/assignments/validate-magic-link?token=${encodeURIComponent(token)}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.response?.data?.error || 'Magic link validation failed');
  }
};

/**
 * Create a new quiz (JWT Required)
 * @param {Object} quizData - Quiz data
 * @param {string} quizData.title - Quiz title
 * @returns {Promise<Object>} Response containing quiz ID
 */
export const createQuiz = async (quizData) => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.post('/quizzes', quizData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Quiz creation failed');
  }
};

/**
 * Update a quiz (JWT Required)
 * @param {string} id - Quiz ID
 * @param {Object} quizData - Updated quiz data
 * @param {string} quizData.title - Updated quiz title
 * @returns {Promise<Object>} Response containing quiz ID
 */
export const updateQuiz = async (id, quizData) => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.put(`/quizzes/${id}`, quizData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Quiz update failed');
  }
};

/**
 * Delete a quiz (JWT Required)
 * @param {string} id - Quiz ID
 * @returns {Promise} 204 NO CONTENT
 */
export const deleteQuiz = async (id) => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.delete(`/quizzes/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Quiz deletion failed');
  }
};

/**
 * Restore a deleted quiz (JWT Required)
 * @param {string} id - Quiz ID
 * @returns {Promise<Object>} Response containing quiz data
 */
export const restoreQuiz = async (id) => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.post(`/quizzes/${id}/restore`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Quiz restoration failed');
  }
};

/**
 * Get questions for a quiz (Public)
 * @param {string} id - Quiz ID
 * @returns {Promise<Array>} Array of questions
 */
export const getQuizQuestions = async (id) => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.get(`/quizzes/${id}/questions`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch quiz questions');
  }
};

/**
 * Get quiz details for candidate (Public)
 * @param {string} id - Quiz ID
 * @returns {Promise<Object>} Quiz details (title, totalMarks, totalQuestions, maxWarnings, durationMinutes)
 */
export const getQuizDetails = async (id) => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.get(`/quizzes/${id}/details`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || error.response?.data?.message || 'Failed to fetch quiz details');
  }
};

/**
 * Add a question to a quiz (JWT Required)
 * @param {string} quizId - Quiz ID
 * @param {Object} questionData - Question data
 * @param {string} questionData.questionId - Question ID to add
 * @returns {Promise<Object>} Response containing association ID and question ID
 */
export const addQuestionToQuiz = async (quizId, questionData) => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.post(`/quizzes/${quizId}/questions`, questionData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to add question to quiz');
  }
};

/**
 * Update question in quiz (JWT Required)
 * @param {string} quizId - Quiz ID
 * @param {string} questionId - Question ID
 * @param {Object} updateData - Update data
 * @param {number} updateData.marks - Marks for the question
 * @returns {Promise<Object>} Response containing association ID
 */
export const updateQuestionInQuiz = async (quizId, questionId, updateData) => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.put(`/quizzes/${quizId}/questions/${questionId}`, updateData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to update question in quiz');
  }
};

/**
 * Remove question from quiz (JWT Required)
 * @param {string} quizId - Quiz ID
 * @param {string} questionId - Question ID
 * @returns {Promise} 204 NO CONTENT
 */
export const removeQuestionFromQuiz = async (quizId, questionId) => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.delete(`/quizzes/${quizId}/questions/${questionId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to remove question from quiz');
  }
};


// Example usage:
// const res = await quizService.getQuizzes();
// const res = await quizService.createQuiz({ title: 'JavaScript Fundamentals' });