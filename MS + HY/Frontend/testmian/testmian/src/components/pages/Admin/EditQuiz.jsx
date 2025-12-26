import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import FormContainer from '../../shared/FormContainer.jsx';
import InputField from '../../common/InputField.jsx';
import SelectField from '../../common/SelectField.jsx';
import Button from '../../common/Button.jsx';
import QuizQuestionSelector from './QuizQuestionSelector.jsx';
import { getQuizById, updateQuiz as apiUpdateQuiz, getQuizQuestions, addQuestionToQuiz, removeQuestionFromQuiz } from '../../../api/quizService.js';

export default function EditQuiz() {
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('30');
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [error, setError] = useState('');
  const [isDeleted, setIsDeleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  
  // Helper function to normalize question IDs to numbers for consistent comparison
  const normalizeQuestionId = (id) => {
    if (id == null) return null;
    if (typeof id === 'number') return id;
    if (typeof id === 'string' && !isNaN(id)) return parseInt(id, 10);
    return id;
  };

  // Load quiz data when component mounts
  useEffect(() => {
    const loadQuizData = async () => {
      setLoadingData(true);
      setError('');
      try {
        // Try to fetch quiz from API
        const quiz = await getQuizById(id);
        
        if (quiz) {
          // Check if quiz is deleted
          if (quiz.deletedAt != null || (quiz.isActive === false && quiz.deletedAt != null)) {
            setIsDeleted(true);
            setError('Cannot edit deleted quiz. Restore it to modify.');
            setLoadingData(false);
            return;
          }
          
          setIsDeleted(false);
          setName(quiz.title || quiz.name || '');
          setDuration((quiz.durationMinutes || quiz.duration || 30).toString());
          
          
          // Fetch existing quiz questions
          try {
            const quizQuestions = await getQuizQuestions(id);
            
            if (quizQuestions && Array.isArray(quizQuestions) && quizQuestions.length > 0) {
              // Extract question IDs from the questions and normalize them
              const questionIds = quizQuestions.map(q => {
                // Handle different question ID field names
                const questionId = q.questionId || q.id || q.originalQuestionId || q.question?.questionId || q.question?.id;
                return normalizeQuestionId(questionId);
              }).filter(id => id != null); // Remove null/undefined values
              
              setSelectedQuestions(questionIds);
            } else {
              // No questions found, set to empty
              setSelectedQuestions([]);
            }
          } catch (questionError) {
            console.warn('Failed to fetch quiz questions:', questionError);
            // If questions can't be fetched, set empty array
            setSelectedQuestions([]);
          }
        } else {
          // If quiz not found, redirect to quiz list
          toast.error('Quiz not found');
          navigate('/admin/quizzes');
        }
      } catch (error) {
        console.error('Failed to fetch quiz from API:', error);
        // Check if error is about deleted quiz
        if (error.message && (error.message.includes('deleted') || error.message.includes('not found'))) {
          setIsDeleted(true);
          setError('Cannot edit deleted quiz. Restore it to modify.');
        } else {
          // If quiz not found, show error and redirect
          toast.error(error.message || 'Failed to load quiz');
          navigate('/admin/quizzes');
        }
      } finally {
        setLoadingData(false);
      }
    };
    
    if (id) {
      loadQuizData();
    }
  }, [id, navigate]);
  
  const handleQuestionSelection = useCallback((questionIds) => {
    setSelectedQuestions(questionIds);
  }, []);
  
  const submit = async (e) => {
    e.preventDefault();
    
    // Check if quiz is deleted
    if (isDeleted) {
      setError('Cannot edit deleted quiz. Restore it to modify.');
      toast.error('Cannot edit deleted quiz. Restore it to modify.');
      return;
    }
    
    // Trim and validate required fields
    const trimmedName = name?.trim() || '';
    const trimmedDuration = duration?.trim() || '';
    
    if (!trimmedName || !trimmedDuration) {
      toast.error('Please fill in all required fields.');
      return;
    }
    
    // Validate duration is a positive number
    const durationNum = parseInt(trimmedDuration, 10);
    if (isNaN(durationNum) || durationNum < 1) {
      toast.error('Duration must be a positive number.');
      return;
    }
    
    try {
      setError('');
      setLoading(true);
      
      // Update quiz via API - use correct field names expected by backend
      const updatedQuiz = {
        title: trimmedName,
        durationMinutes: durationNum, // Backend expects 'durationMinutes', not 'duration'
        description: `Quiz with questions assigned` // Optional description
      };
      
      const result = await apiUpdateQuiz(id, updatedQuiz);
      
      if (result) {
        // Now update questions - fetch current questions first
        try {
          const currentQuestions = await getQuizQuestions(id);
          // Normalize current question IDs to numbers for consistent comparison
          const currentQuestionIds = (currentQuestions || []).map(q => {
            const questionId = q.questionId || q.id || q.originalQuestionId || q.question?.questionId || q.question?.id;
            return normalizeQuestionId(questionId);
          }).filter(id => id != null);
          
          // Normalize selected question IDs to numbers
          const normalizedSelectedQuestions = selectedQuestions.map(id => normalizeQuestionId(id)).filter(id => id != null);
          
          // Find questions to add and remove (using normalized IDs)
          const questionsToAdd = normalizedSelectedQuestions.filter(id => !currentQuestionIds.includes(id));
          const questionsToRemove = currentQuestionIds.filter(id => !normalizedSelectedQuestions.includes(id));
          
          // Remove questions that are no longer selected
          for (const questionId of questionsToRemove) {
            try {
              await removeQuestionFromQuiz(id, questionId);
            } catch (removeError) {
              console.warn(`Failed to remove question ${questionId}:`, removeError);
              toast.warning(`Failed to remove question ${questionId}. Please try again.`);
            }
          }
          
          // Add new questions
          for (const questionId of questionsToAdd) {
            try {
              await addQuestionToQuiz(id, { questionId: questionId });
            } catch (addError) {
              console.warn(`Failed to add question ${questionId}:`, addError);
              toast.warning(`Failed to add question ${questionId}. Please try again.`);
            }
          }
          
          toast.success(`Quiz "${trimmedName}" updated successfully!`);
          // Small delay to show success message before navigation
          setTimeout(() => {
            navigate('/admin/quizzes');
          }, 500);
        } catch (questionUpdateError) {
          console.error('Failed to update quiz questions:', questionUpdateError);
          // Quiz metadata was updated, but questions might not be
          toast.warning(`Quiz "${trimmedName}" metadata updated, but there was an issue updating questions. Please check the quiz.`);
          setTimeout(() => {
            navigate('/admin/quizzes');
          }, 2000);
        }
      } else {
        throw new Error('Quiz update failed - no response from server');
      }
    } catch (error) {
      console.error('Failed to update quiz via API:', error);
      const errorMessage = error.message || 'Failed to update quiz. Please try again.';
      
      // Check if error is about deleted quiz
      if (errorMessage.includes('deleted') || errorMessage.includes('Cannot edit') || errorMessage.includes('not found')) {
        setIsDeleted(true);
        setError('Cannot edit deleted quiz. Restore it to modify.');
        toast.error('Cannot edit deleted quiz. Restore it to modify.');
      } else {
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };
  
  // Show loading state while fetching data
  if (loadingData) {
    return (
      <FormContainer title="Edit Quiz">
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Loading quiz data...</p>
          </div>
        </div>
      </FormContainer>
    );
  }

  return (
    <FormContainer title="Edit Quiz">
      <div className="mb-3">
        <Button variant="outline" onClick={() => navigate('/admin/quizzes')} disabled={loading}>
          Back to Quizzes
        </Button>
      </div>
      
      {error && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-800 dark:text-red-200 font-medium">{error}</p>
          {isDeleted && (
            <p className="text-sm text-red-600 dark:text-red-400 mt-2">
              Please restore the quiz from the quiz list to edit it.
            </p>
          )}
        </div>
      )}
      
      
      {isDeleted ? (
        <div className="p-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <p className="text-yellow-800 dark:text-yellow-200">
            This quiz has been deleted and cannot be edited. Please restore it first.
          </p>
        </div>
      ) : (
        <>
          <form onSubmit={submit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <InputField 
              label="Quiz Name" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required
              disabled={loading}
            />
            <InputField 
              label="Duration (minutes)" 
              type="number" 
              min="1" 
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
              disabled={loading}
            />
            <div className="col-span-full">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                You can assign any number of questions. During the quiz attempt, 10 questions will be randomly selected from the assigned questions.
              </p>
            </div>
            <div className="col-span-full">
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </span>
                ) : (
                  'Save'
                )}
              </Button>+
            </div>
          </form>
          
          <div className="mt-6">
            <QuizQuestionSelector 
              selectedQuestions={selectedQuestions}
              onSelectionChange={handleQuestionSelection}
              totalQuestionsNeeded={null}
              quizId={id}
            />
          </div>
        </>
      )}
    </FormContainer>
  );
}