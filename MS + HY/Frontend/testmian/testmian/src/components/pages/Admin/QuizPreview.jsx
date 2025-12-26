import React, { useState, useEffect } from 'react'
import Card from '../../layout/Card.jsx'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Button from '../../common/Button.jsx'
import LoadingSpinner from '../../common/LoadingSpinner.jsx'
import { getQuizById, getQuizQuestions } from '../../../api/quizService.js'

export default function QuizPreview() {
  const [selectedQuestions, setSelectedQuestions] = useState([])
  const [quizDetails, setQuizDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { id } = useParams() // Get quiz ID from URL params
  
  useEffect(() => {
    const loadQuizData = async () => {
      try {
        setLoading(true)
        setError('')
        
        // Fetch quiz details from API
        const quiz = await getQuizById(id)
        
        if (!quiz) {
          navigate('/admin/quizzes')
          return
        }
        
        // Fetch quiz questions from API
        const quizQuestions = await getQuizQuestions(id)
        
        if (!quizQuestions || quizQuestions.length === 0) {
          console.warn('No questions returned from API for quiz ID:', id)
          setSelectedQuestions([])
          setQuizDetails({
            id: quiz.quizId || quiz.id,
            name: quiz.title,
            description: quiz.description,
            duration: quiz.durationMinutes || quiz.duration,
            totalQuestions: 0
          })
          return
        }
        
        // Transform questions to match expected format
        // The API now returns full question details with options
        const transformedQuestions = quizQuestions.map((qq, idx) => {
          // Handle both old format (with nested question) and new format (flat)
          const question = qq.question || qq
          
          // Extract options - handle different possible structures
          // Options can be in qq.options (from backend) or question.options
          let options = qq.options || question.options || []
          if (!Array.isArray(options) && typeof options === 'object') {
            // If options is an object, convert to array
            options = Object.values(options)
          }
          
          const transformed = {
            id: qq.questionId || question.questionId || question.id || qq.id,
            text: qq.questionText || question.questionText || question.text,
            category: qq.categoryName || question.category?.categoryName || question.categoryName || question.category,
            difficulty: qq.difficultyName || question.difficulty?.displayName || question.difficultyName || question.difficulty,
            type: qq.typeName || question.questionType?.displayName || question.typeName || question.type,
            optionA: options?.[0]?.optionText || question.optionA || 'Option A',
            optionB: options?.[1]?.optionText || question.optionB || 'Option B',
            optionC: options?.[2]?.optionText || question.optionC || 'Option C',
            optionD: options?.[3]?.optionText || question.optionD || 'Option D'
          }
          
          return transformed
        })
        
        setSelectedQuestions(transformedQuestions)
        
        // Transform API data to match expected format (set after questions are loaded)
        setQuizDetails({
          id: quiz.quizId || quiz.id,
          name: quiz.title,
          description: quiz.description,
          duration: quiz.durationMinutes || quiz.duration,
          totalQuestions: transformedQuestions.length
        })
      } catch (err) {
        console.error('Failed to load quiz data:', err)
        setError(err.message || 'Failed to load quiz data')
      } finally {
        setLoading(false)
      }
    }
    
    if (id) {
      loadQuizData()
    }
  }, [id, navigate])
  
  if (loading) {
    return (
      <Card>
        <div className="flex items-center justify-center p-8">
          <LoadingSpinner />
        </div>
      </Card>
    )
  }
  
  if (error) {
    return (
      <Card>
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
            <Button onClick={() => navigate('/admin/quizzes')}>Back to Quizzes</Button>
          </div>
        </div>
      </Card>
    )
  }
  
  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Quiz Preview</h2>
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">Preview questions and settings before publishing.</p>
        </div>
        <Link to="/admin/quizzes">
          <Button variant="outline">Back to Quiz Dashboard</Button>
        </Link>
      </div>
      
      {/* Quiz information */}
      {quizDetails && (
        <div className="mt-4 p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <h3 className="font-medium text-slate-800 dark:text-slate-100">Quiz Details</h3>
          <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Name</p>
              <p className="text-slate-800 dark:text-slate-200">{quizDetails.name}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Duration</p>
              <p className="text-slate-800 dark:text-slate-200">{quizDetails.duration} minutes</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Questions</p>
              <p className="text-slate-800 dark:text-slate-200">{quizDetails.totalQuestions || selectedQuestions.length}</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Questions preview */}
      <div className="mt-6 space-y-6">
        {selectedQuestions.length > 0 ? (
          selectedQuestions.map((question, index) => (
            <div 
              key={question.id} 
              className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <h3 className="font-medium text-slate-800 dark:text-slate-100">
                Question {index + 1}: {question.text}
              </h3>
              <div className="mt-3 space-y-2">
                <div className="flex items-center">
                  <input 
                    type="radio" 
                    id={`optionA-${question.id}`} 
                    name={`question-${question.id}`} 
                    className="mr-2"
                  />
                  <label 
                    htmlFor={`optionA-${question.id}`} 
                    className="text-slate-700 dark:text-slate-300"
                  >
                    {question.optionA || 'Option A'}
                  </label>
                </div>
                <div className="flex items-center">
                  <input 
                    type="radio" 
                    id={`optionB-${question.id}`} 
                    name={`question-${question.id}`} 
                    className="mr-2"
                  />
                  <label 
                    htmlFor={`optionB-${question.id}`} 
                    className="text-slate-700 dark:text-slate-300"
                  >
                    {question.optionB || 'Option B'}
                  </label>
                </div>
                <div className="flex items-center">
                  <input 
                    type="radio" 
                    id={`optionC-${question.id}`} 
                    name={`question-${question.id}`} 
                    className="mr-2"
                  />
                  <label 
                    htmlFor={`optionC-${question.id}`} 
                    className="text-slate-700 dark:text-slate-300"
                  >
                    {question.optionC || 'Option C'}
                  </label>
                </div>
                <div className="flex items-center">
                  <input 
                    type="radio" 
                    id={`optionD-${question.id}`} 
                    name={`question-${question.id}`} 
                    className="mr-2"
                  />
                  <label 
                    htmlFor={`optionD-${question.id}`} 
                    className="text-slate-700 dark:text-slate-300"
                  >
                    {question.optionD || 'Option D'}
                  </label>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-slate-600 dark:text-slate-400">No questions selected for this quiz.</p>
          </div>
        )}
      </div>
    </Card>
  )
}