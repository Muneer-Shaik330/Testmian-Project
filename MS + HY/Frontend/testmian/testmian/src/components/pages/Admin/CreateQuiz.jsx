import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import FormContainer from '../../shared/FormContainer.jsx';
import InputField from '../../common/InputField.jsx';
import SelectField from '../../common/SelectField.jsx';
import Button from '../../common/Button.jsx';
import QuizQuestionSelector from './QuizQuestionSelector.jsx';
import { createQuiz as apiCreateQuiz, addQuestionToQuiz } from '../../../api/quizService.js';

export default function CreateQuiz() {
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('30');
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [quizId, setQuizId] = useState(null);
  const navigate = useNavigate();
  
  const handleQuestionSelection = (questionIds) => {
    setSelectedQuestions(questionIds);
  };
  
  const submit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!name || !duration) {
      toast.error('Please fill in all required fields.');
      return;
    }
    
    // Don't validate questions here - allow quiz creation first, then question selection
    try {
      // Create quiz via API - use correct field names expected by backend
      const newQuiz = {
        title: name,
        durationMinutes: parseInt(duration), // Backend expects 'durationMinutes', not 'duration'
        description: `Quiz with ${selectedQuestions.length} questions assigned` // Optional description
      };
      
      const savedQuiz = await apiCreateQuiz(newQuiz);
      
      if (savedQuiz && (savedQuiz.id || savedQuiz.quizId)) {
        // Backend might return 'id' or 'quizId' depending on DTO mapping
        const quizIdValue = savedQuiz.id || savedQuiz.quizId;
        setQuizId(quizIdValue);
        toast.success(`Quiz "${name}" created successfully! Now select questions below.`);
        // Stay on page to allow question selection - don't navigate yet
      } else {
        throw new Error('Quiz creation failed - no ID returned');
      }
    } catch (error) {
      console.error('Failed to create quiz via API:', error);
      const errorMessage = error.message || error.response?.data?.message || error.response?.data?.error || 'Unknown error';
      toast.error(`Failed to create quiz: ${errorMessage}`);
    }
  };

  const handleFinalizeQuiz = async () => {
    if (!quizId) {
      toast.warning('Please create the quiz first.');
      return;
    }

    // Allow any number of questions - at least 10 recommended for proper randomization
    if (selectedQuestions.length < 10) {
      const proceed = window.confirm(
        `You have selected ${selectedQuestions.length} questions. ` +
        `It's recommended to have at least 10 questions for proper randomization. ` +
        `During the quiz, 10 questions will be randomly selected from the assigned questions. ` +
        `Do you want to proceed with ${selectedQuestions.length} questions?`
      );
      if (!proceed) {
        return;
      }
    }

    try {
      // Add selected questions to the quiz
      for (const questionId of selectedQuestions) {
        try {
          await addQuestionToQuiz(quizId, { questionId });
        } catch (error) {
          console.warn(`Failed to add question ${questionId} to quiz via API:`, error);
          toast.error(`Failed to add question ${questionId}. Please try again.`);
          return;
        }
      }
      
      toast.success(`Quiz "${name}" finalized successfully with ${selectedQuestions.length} questions!`);
      navigate('/admin/quizzes');
    } catch (error) {
      console.warn('Failed to finalize quiz:', error);
      toast.error('Failed to finalize quiz. Please try again.');
    }
  };
  
  return (
    <FormContainer title="Create Quiz">
      <div className="mb-3">
        <Button variant="outline" onClick={() => navigate('/admin/quizzes')}>Back to Quizzes</Button>
      </div>
      <form onSubmit={submit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <InputField 
          label="Quiz Name" 
          value={name} 
          onChange={(e) => setName(e.target.value)} 
          required 
        />
        <InputField 
          label="Duration (minutes)" 
          type="number" 
          min="1" 
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          required
        />
        <div className="col-span-full">
          <Button type="submit">Create Quiz</Button>
        </div>
      </form>
      
      {/* Show question selection only after quiz is created */}
      {quizId && (
        <div className="mt-6 space-y-6">
          {/* Manual Question Selector */}
          <QuizQuestionSelector 
            selectedQuestions={selectedQuestions}
            onSelectionChange={handleQuestionSelection}
            totalQuestionsNeeded={null}
            quizId={quizId}
          />

          {/* Finalize Button - Show when questions are selected */}
          {selectedQuestions.length > 0 && (
            <div className="flex justify-end gap-4">
              <Button 
                onClick={handleFinalizeQuiz}
                className="px-6 py-2 bg-green-600 hover:bg-green-700"
              >
                Finalize Quiz ({selectedQuestions.length} questions assigned)
              </Button>
            </div>
          )}
          
          {/* Show message if no questions selected yet */}
          {selectedQuestions.length === 0 && (
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-700 dark:text-blue-300">
              <p className="font-medium">Quiz created! Please select questions using the options above.</p>
              <p className="text-sm mt-1 text-blue-600 dark:text-blue-400">
                ℹ️ You can assign any number of questions. During the quiz attempt, 10 questions will be randomly selected from the assigned questions.
              </p>
            </div>
          )}
        </div>
      )}
    </FormContainer>
  );
}