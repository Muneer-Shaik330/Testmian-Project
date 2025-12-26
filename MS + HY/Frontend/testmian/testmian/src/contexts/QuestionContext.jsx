import React, { createContext, useContext, useState, useEffect } from 'react';
import * as localStorageUtils from '../utils/localStorage.js';
import { useAuth } from './AuthContext.jsx';
import { getQuestions, createQuestion, updateQuestion, deleteQuestion, restoreQuestion as apiRestoreQuestion } from '../api/questionService.js';

const QuestionContext = createContext();

export const useQuestions = () => {
  const context = useContext(QuestionContext);
  if (!context) {
    throw new Error('useQuestions must be used within a QuestionProvider');
  }
  return context;
};

export const QuestionProvider = ({ children }) => {
  const [questions, setQuestions] = useState([]);
  const { user } = useAuth();
  
  // Load questions from API on initial load and when user changes
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        // Try to fetch questions from API first - include deleted questions
        // Don't pass page/limit to get all questions
        const apiResponse = await getQuestions(true);
        
        // Handle both paginated response and array response
        const apiQuestions = Array.isArray(apiResponse) 
          ? apiResponse 
          : (apiResponse?.data || []);
        
        // Transform API data to match expected format
        const transformedQuestions = apiQuestions.map(question => {
            // Extract type with multiple fallbacks
            let questionType = '-'
            if (question.questionTypeDisplayName) {
              questionType = question.questionTypeDisplayName
            } else if (question.questionType?.typeName) {
              questionType = question.questionType.typeName
            } else if (question.questionType?.displayName) {
              questionType = question.questionType.displayName
            } else if (question.questionType?.typeKey) {
              questionType = question.questionType.typeKey
            } else if (question.type?.typeName) {
              questionType = question.type.typeName
            } else if (question.typeName) {
              questionType = question.typeName
            } else if (question.type) {
              questionType = typeof question.type === 'string' ? question.type : String(question.type)
            } else if (question.questionTypeKey) {
              questionType = question.questionTypeKey
            }
            
            // Determine if question is deleted
            const hasDeletedAt = question.deletedAt != null && question.deletedAt !== undefined && question.deletedAt !== ''
            const isInactive = question.isActive === false || question.isActive === 'false' || question.isActive === 0
            const isDeleted = hasDeletedAt || (isInactive && hasDeletedAt)
            
            return {
              id: question.questionId || question.id,
              text: question.questionText || question.text,
              type: questionType,
              category: question.category?.categoryName || question.categoryName || question.category,
              difficulty: question.difficulty?.displayName || question.difficulty?.difficultyKey || 
                         question.difficultyName || question.difficulty || question.difficultyLevel,
              categoryId: question.category?.categoryId || question.categoryId,
              difficultyId: question.difficulty?.difficultyId || question.difficultyId,
              typeId: question.questionType?.typeId || question.questionTypeId || question.typeId,
              status: isDeleted ? 'deleted' : 'active',
              createdAt: question.createdAt,
              updatedAt: question.updatedAt,
              deletedAt: question.deletedAt,
              isActive: question.isActive
            }
          });
        
        setQuestions(transformedQuestions);
      } catch (error) {
        console.warn('Failed to fetch questions from API, falling back to localStorage:', error);
        // Fallback to localStorage if API fails
        const savedQuestions = localStorageUtils.getQuestions();
        setQuestions(savedQuestions);
      }
    };
    
    if (user) {
      fetchQuestions();
    }
  }, [user]);
  
  // Save questions to localStorage whenever they change (for backward compatibility)
  useEffect(() => {
    localStorageUtils.saveQuestions(questions);
  }, [questions]);

  // Function to refresh questions from API (defined before use)
  const refreshQuestions = async () => {
    try {
      // Include deleted questions in the refresh
      // Don't pass page/limit to get all questions
      const apiResponse = await getQuestions(true);
      
      // Handle both paginated response and array response
      const apiQuestions = Array.isArray(apiResponse) 
        ? apiResponse 
        : (apiResponse?.data || []);
      
      const transformedQuestions = apiQuestions.map(question => {
          // Extract type with multiple fallbacks
          let questionType = '-'
          if (question.questionTypeDisplayName) {
            questionType = question.questionTypeDisplayName
          } else if (question.questionType?.typeName) {
            questionType = question.questionType.typeName
          } else if (question.questionType?.displayName) {
            questionType = question.questionType.displayName
          } else if (question.questionType?.typeKey) {
            questionType = question.questionType.typeKey
          } else if (question.type?.typeName) {
            questionType = question.type.typeName
          } else if (question.typeName) {
            questionType = question.typeName
          } else if (question.type) {
            questionType = typeof question.type === 'string' ? question.type : String(question.type)
          } else if (question.questionTypeKey) {
            questionType = question.questionTypeKey
          }
          
            // Determine if question is deleted
            const hasDeletedAt = question.deletedAt != null && question.deletedAt !== undefined && question.deletedAt !== ''
            const isInactive = question.isActive === false || question.isActive === 'false' || question.isActive === 0
            const isDeleted = hasDeletedAt || (isInactive && hasDeletedAt)
            
            return {
              id: question.questionId || question.id,
              text: question.questionText || question.text,
              type: questionType,
              category: question.category?.categoryName || question.categoryName || question.category,
              difficulty: question.difficulty?.displayName || question.difficulty?.difficultyKey || 
                         question.difficultyName || question.difficulty || question.difficultyLevel,
              categoryId: question.category?.categoryId || question.categoryId,
              difficultyId: question.difficulty?.difficultyId || question.difficultyId,
              typeId: question.questionType?.typeId || question.questionTypeId || question.typeId,
              status: isDeleted ? 'deleted' : 'active',
              createdAt: question.createdAt,
              updatedAt: question.updatedAt,
              deletedAt: question.deletedAt,
              isActive: question.isActive
            }
          });
      setQuestions(transformedQuestions);
    } catch (error) {
      console.warn('Failed to refresh questions from API:', error);
    }
  };

  const softDeleteQuestion = async (id) => {
    try {
      // Try to delete via API first
      await deleteQuestion(id);
      // Refresh questions from API after successful deletion
      await refreshQuestions();
    } catch (error) {
      console.warn('Failed to delete question via API:', error);
      // Update local state to mark as deleted
      setQuestions(prevQuestions => 
        prevQuestions.map(q => q.id === id ? { ...q, status: 'deleted', deletedAt: new Date() } : q)
      );
      throw error;
    }
  };
  
  const restoreQuestion = async (id) => {
    try {
      // Try to restore via API first
      await apiRestoreQuestion(id);
      // Refresh questions from API after successful restore
      await refreshQuestions();
    } catch (error) {
      console.warn('Failed to restore question via API:', error);
      // Update local state to mark as active
      setQuestions(prevQuestions => 
        prevQuestions.map(q => q.id === id ? { ...q, status: 'active', deletedAt: null } : q)
      );
      throw error;
    }
  };
  
  const addQuestion = async (question) => {
    try {
      // Try to add via API first
      const newQuestion = await createQuestion(question);
      // Update local storage and state
      const localQuestion = localStorageUtils.addQuestion(question);
      setQuestions(prevQuestions => [...prevQuestions, localQuestion]);
      return localQuestion;
    } catch (error) {
      console.warn('Failed to add question via API, falling back to localStorage:', error);
      // Fallback to localStorage if API fails
      const newQuestion = localStorageUtils.addQuestion(question);
      setQuestions(prevQuestions => [...prevQuestions, newQuestion]);
      return newQuestion;
    }
  };
  
  const updateQuestionApi = async (id, updatedQuestion) => {
    try {
      // Try to update via API first
      await updateQuestion(id, updatedQuestion);
      // Update local storage and state
      const result = localStorageUtils.updateQuestion(id, updatedQuestion);
      if (result) {
        setQuestions(prevQuestions => 
          prevQuestions.map(q => q.id === id ? result : q)
        );
      }
      return result;
    } catch (error) {
      console.warn('Failed to update question via API, falling back to localStorage:', error);
      // Fallback to localStorage if API fails
      const result = localStorageUtils.updateQuestion(id, updatedQuestion);
      if (result) {
        setQuestions(prevQuestions => 
          prevQuestions.map(q => q.id === id ? result : q)
        );
      }
      return result;
    }
  };
  
  
  return (
    <QuestionContext.Provider value={{ 
      questions, 
      softDeleteQuestion, 
      restoreQuestion,
      addQuestion,
      updateQuestion: updateQuestionApi,
      refreshQuestions
    }}>
      {children}
    </QuestionContext.Provider>
  );
};