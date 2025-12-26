import api from './api';

// Analytics Service - Handles all analytics-related API calls

/**
 * Get latest records (Public)
 * @returns {Promise<Array>} Array of latest records
 */
export const getLatestRecords = async () => {
  try {
    // Use /latest-test-records which returns real database data
    const response = await api.get('/analytics/latest-test-records');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch latest records');
  }
};

/**
 * Get question analysis with correct answer percentage, difficulty, and average time spent
 * @param {number} quizId - Optional quiz ID to filter questions
 * @returns {Promise<Object>} Response containing question analysis data
 */
export const getQuestionAnalysis = async (quizId = null) => {
  try {
    const params = quizId ? { quizId } : {};
    const response = await api.get('/analytics/question-analysis', { params });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch question analysis');
  }
};

/**
 * Get daily quiz attempts for the last 7 days
 * @returns {Promise<Array>} Array of daily attempt data with date, uniqueStudents, and attemptCount
 */
export const getDailyQuizAttempts = async () => {
  try {
    const response = await api.get('/analytics/quiz-attempts/daily');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch daily quiz attempts');
  }
};


/**
 * Get weekly quiz attempts for the last 6 weeks
 * @returns {Promise<Array>} Array of weekly attempt data with week, uniqueStudents, and attemptCount
 */
export const getWeeklyQuizAttempts = async () => {
  try {
    const response = await api.get('/analytics/quiz-attempts/weekly');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch weekly quiz attempts');
  }
};

/**
 * Get peak hours quiz attempts
 * @returns {Promise<Array>} Array of peak hours data with slot and count
 */
export const getPeakHoursQuizAttempts = async () => {
  try {
    const response = await api.get('/analytics/quiz-attempts/peak-hours');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch peak hours quiz attempts');
  }
};

/**
 * Get admin dashboard metadata (active quizzes, total candidates, average score, total violations)
 * @returns {Promise<Object>} Dashboard metadata
 */
export const getAdminDashboardMetadata = async () => {
  try {
    const response = await api.get('/analytics/admin-dashboard-metadata');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch admin dashboard metadata');
  }
};

/**
 * Get candidates with status (ACTIVE/INACTIVE) and latest score
 * @returns {Promise<Array>} Array of candidates with status and scores
 */
export const getCandidatesWithStatus = async () => {
  try {
    const response = await api.get('/analytics/candidates-with-status');
    console.log('getCandidatesWithStatus response:', response);
    console.log('getCandidatesWithStatus response.data:', response.data);
    
    // Ensure we return an array
    if (Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      console.warn('Unexpected response format:', response.data);
      return [];
    }
  } catch (error) {
    console.error('Error fetching candidates with status:', error);
    console.error('Error response:', error.response);
    throw new Error(error.response?.data?.message || 'Failed to fetch candidates with status');
  }
};

/**
 * Get category performance for pie chart
 * @returns {Promise<Array>} Array of category performance data
 */
export const getCategoryPerformance = async () => {
  try {
    const response = await api.get('/analytics/category-performance');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch category performance');
  }
};

/**
 * Get violation distribution for pie chart
 * @returns {Promise<Array>} Array of violation distribution data
 */
export const getViolationDistribution = async () => {
  try {
    const response = await api.get('/analytics/violations/distribution');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch violation distribution');
  }
};

// Example usage:
// const res = await analyticsService.getLatestRecords();
// const res = await analyticsService.getQuestionAnalysis();