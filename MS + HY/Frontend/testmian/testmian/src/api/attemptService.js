import api from './api';


export const startAttemptByAssignment = async (startData) => {
  try {
    const response = await api.post(`/attempts/start-by-assignment?assignmentId=${startData.assignmentId}&candidateId=${startData.candidateId}`);
    return response.data;
  } catch (error) {
    
    let errorMessage = 'Failed to start attempt';
    
    if (error.response) {
      errorMessage = error.response?.data?.error || 
                    error.response?.data?.message || 
                    `Server error: ${error.response.status}`;
    } else if (error.request) {
      errorMessage = 'Network error: Could not connect to server. Please ensure the quiz attempt service is running on port 8084.';
    } else {
      errorMessage = error.message || 'Failed to start attempt';
    }
    
    throw new Error(errorMessage);
  }
};

export const submitAnswer = async (answerData) => {
  try {
    const response = await api.post('/attempts/answer', null, {
      params: {
        attemptId: answerData.attemptId,
        questionId: answerData.questionId,
        selectedOptionId: answerData.selectedOptionId
      }
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Failed to submit answer';
      if (errorMessage.includes('already ended') || errorMessage.includes('expired') || errorMessage.includes('timed out')) {
        throw new Error('This quiz has already ended. Your answers have been saved.');
      }
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error('Network error: Unable to connect to the server. Please check your connection.');
    } else {
      throw new Error(error.message || 'Failed to submit answer');
    }
  }
};

export const submitAttempt = async (attemptId) => {
  try {
    const response = await api.post(`/attempts/submit/${attemptId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to submit attempt');
  }
};

export const autoSubmitAttempt = async (attemptId) => {
  try {
    const response = await api.post(`/attempts/auto-submit/${attemptId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to auto-submit attempt');
  }
};


export const getAttemptStatus = async (attemptId) => {
  try {
    const response = await api.get(`/attempts/${attemptId}/status`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch attempt status');
  }
};

export const getAttemptQuestions = async (attemptId, candidateId = null) => {
  try {
    const url = candidateId 
      ? `/attempts/${attemptId}/questions?candidateId=${candidateId}`
      : `/attempts/${attemptId}/questions`;
    const response = await api.get(url);
    
    if (response.data && typeof response.data === 'object' && !Array.isArray(response.data)) {
      if (response.data.error || response.data.message) {
        throw new Error(response.data.message || response.data.error);
      }
    }
    
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message 
      || error.response?.data?.error 
      || (error.response?.data && Array.isArray(error.response.data) && error.response.data[0]?.error)
      || (error.response?.data && Array.isArray(error.response.data) && error.response.data[0]?.message)
      || error.message 
      || 'Failed to fetch attempt questions';
    throw new Error(errorMessage);
  }
};

export const getAttemptTimer = async (attemptId) => {
  try {
    const response = await api.get(`/attempts/${attemptId}/timer`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch attempt timer');
  }
};


export const recordViolation = async (violationData) => {
  try {
    const response = await api.post('/attempt/' + violationData.attemptId + '/violation', {
      candidateId: violationData.candidateId,
      violationKey: violationData.violationKey,
      description: violationData.description,
      deviceInfo: violationData.deviceInfo || navigator.userAgent
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || error.response?.data?.message || 'Failed to record violation');
  }
};

export const recordSnapshot = async (snapshotData) => {
  try {
    const response = await api.post(`/attempt/${snapshotData.attemptId}/violation/snapshot`, {
      candidateId: snapshotData.candidateId,
      image: snapshotData.image,
      violationType: snapshotData.violationType || 'WEBCAM_SNAPSHOT'
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || error.response?.data?.message || 'Failed to record snapshot');
  }
};

export const saveAttemptSnapshot = async (snapshotData) => {
  try {
    const response = await api.post(`/attempts/${snapshotData.attemptId}/snapshot`, {
      candidateId: snapshotData.candidateId,
      image: snapshotData.image
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || error.response?.data?.message || 'Failed to save snapshot');
  }
};

export const getAttemptViolations = async (attemptId, params) => {
  try {
    const response = await api.get(`/quiz-monitoring/violations/${attemptId}`, { params });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch attempt violations');
  }
};

export const getMonitoringStatus = async (attemptId, params) => {
  try {
    const response = await api.get(`/quiz-monitoring/status/${attemptId}`, { params });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch monitoring status');
  }
};

export const createQuizPolicy = async (policyData) => {
  try {
    const response = await api.post('/quiz-policies', policyData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to create quiz policy');
  }
};

export const getQuizPolicy = async (quizId) => {
  try {
    const response = await api.get(`/quiz-policies/quiz/${quizId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch quiz policy');
  }
};

export const updateQuizPolicy = async (quizId, policyData) => {
  try {
    const response = await api.put(`/quiz-policies/quiz/${quizId}`, policyData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to update quiz policy');
  }
};

export const checkQuizPolicyExists = async (quizId) => {
  try {
    const response = await api.get(`/quiz-policies/exists/${quizId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to check quiz policy existence');
  }
};

export const getQuizTimerRemaining = async (attemptId) => {
  try {
    const response = await api.get(`/quiz-timer/${attemptId}/remaining`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch quiz timer remaining time');
  }
};

export const getAttemptSnapshots = async (attemptId) => {
  try {
    const response = await api.get(`/attempts/${attemptId}/snapshots`);
    // Handle both array and object responses
    if (Array.isArray(response.data)) {
      return response.data;
    } else if (response.data?.snapshots) {
      return response.data.snapshots;
    } else if (response.data?.data) {
      return response.data.data;
    }
    return [];
  } catch (error) {
    // If endpoint doesn't exist yet, return empty array instead of throwing
    if (error.response?.status === 404) {
      console.warn('Snapshots endpoint not found, returning empty array');
      return [];
    }
    throw new Error(error.response?.data?.message || 'Failed to fetch attempt snapshots');
  }
};

export const triggerFaceComparison = async (attemptId, candidateId) => {
  try {
    const response = await api.post(`/quiz-monitoring/compare-faces/${attemptId}`, null, {
      params: { candidateId }
    });
    return response.data;
  } catch (error) {
    console.error('Face comparison failed:', error.response?.data?.error || error.message);
    // Don't throw - face comparison failure shouldn't break the quiz flow
    return { error: error.response?.data?.error || error.message };
  }
};