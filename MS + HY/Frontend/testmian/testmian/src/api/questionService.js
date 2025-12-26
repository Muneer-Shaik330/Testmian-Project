import api from './api';

// Question Service - Handles all question-related API calls

/**
 * Get all questions (Admin/SuperAdmin only)
 * @param {boolean} includeDeleted - Whether to include deleted questions
 * @param {number} page - Page number (1-indexed)
 * @param {number} limit - Number of items per page
 * @param {string} search - Search term to filter questions (searches in question text, category, difficulty, type, and ID)
 * @returns {Promise<Object|Array>} Paginated response with {data, total, page, limit, totalPages} or Array of questions (if pagination not used)
 */
export const getQuestions = async (includeDeleted = false, page = null, limit = null, search = null) => {
  try {
    const params = {};
    if (includeDeleted) {
      params.includeDeleted = true;
    }
    if (page !== null && limit !== null) {
      params.page = page;
      params.limit = limit;
    }
    if (search !== null && search !== undefined && search.trim() !== '') {
      params.search = search.trim();
    }
    
    const response = await api.get('/questions', { params });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch questions');
  }
};

/**
 * Get question by ID (Admin/SuperAdmin only)
 * @param {string} id - Question ID
 * @returns {Promise<Object>} Question object
 */
export const getQuestionById = async (id) => {
  try {
    const response = await api.get(`/questions/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch question');
  }
};

/**
 * Create a new question (Admin/SuperAdmin only)
 * @param {Object} questionData - Question data
 * @param {string} questionData.text - Question text
 * @returns {Promise<Object>} Response containing question ID
 */
export const createQuestion = async (questionData) => {
  try {
    const response = await api.post('/questions', questionData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Question creation failed');
  }
};

/**
 * Update a question (Admin/SuperAdmin only)
 * @param {string} id - Question ID
 * @param {Object} questionData - Updated question data
 * @param {string} questionData.text - Updated question text
 * @returns {Promise<Object>} Response containing question ID
 */
export const updateQuestion = async (id, questionData) => {
  try {
    const response = await api.put(`/questions/${id}`, questionData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Question update failed');
  }
};

/**
 * Delete a question (Admin/SuperAdmin only)
 * @param {string} id - Question ID
 * @returns {Promise<string>} Success message
 */
export const deleteQuestion = async (id) => {
  try {
    const response = await api.delete(`/questions/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Question deletion failed');
  }
};

/**
 * Restore a deleted question (Admin/SuperAdmin only)
 * @param {string} id - Question ID
 * @returns {Promise<Object>} Response containing question ID
 */
export const restoreQuestion = async (id) => {
  try {
    const response = await api.patch(`/questions/${id}/restore`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Question restoration failed');
  }
};

/**
 * Get options for a question (Public)
 * @param {string} questionId - Question ID
 * @returns {Promise<Array>} Array of options
 */
export const getQuestionOptions = async (questionId) => {
  try {
    const response = await api.get(`/questions/${questionId}/options`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch question options');
  }
};

/**
 * Get batch of questions by IDs (Public)
 * @param {Array<string>} ids - Array of question IDs
 * @returns {Promise<Array>} Array of questions
 */
export const getQuestionsBatch = async (ids) => {
  try {
    const response = await api.post('/questions/batch', { ids: ids.join(',') });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch questions batch');
  }
};

/**
 * Get all question types (Admin/SuperAdmin only)
 * @returns {Promise<Array>} Array of question types
 */
export const getQuestionTypes = async () => {
  try {
    const response = await api.get('/question-types');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch question types');
  }
};

// Example usage:
// const res = await questionService.getQuestions();
/**
 * Get question count by category (Admin/SuperAdmin only)
 * @returns {Promise<Array>} Array of objects with categoryId and questionCount
 */
export const getQuestionCountByCategory = async () => {
  try {
    const response = await api.get('/questions/count-by-category');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch question count by category');
  }
};

/**
 * Import questions from Excel file (Admin/SuperAdmin only)
 * @param {File} file - Excel file to import
 * @returns {Promise<Object>} Import result with success/failed counts and errors
 */
export const importQuestionsFromExcel = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/questions/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to import questions from Excel');
  }
};
// const res = await questionService.createQuestion({ text: 'What is React?' });