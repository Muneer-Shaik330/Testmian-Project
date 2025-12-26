import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Button from '../../common/Button.jsx'
import Card from '../../layout/Card.jsx'
import LoadingSpinner from '../../common/LoadingSpinner.jsx'
import { getQuestionById, getQuestionOptions } from '../../../api/questionService.js'

export default function QuestionPreview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [question, setQuestion] = useState(null)
  const [options, setOptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  useEffect(() => {
    loadQuestion()
  }, [id])
  
  const loadQuestion = async () => {
    try {
      setLoading(true)
      setError('')
      
      // Fetch question and options in parallel
      const [questionData, optionsData] = await Promise.all([
        getQuestionById(id),
        getQuestionOptions(id).catch(() => []) // If options endpoint fails, use empty array
      ])
      
      // Extract type with multiple fallbacks
      let questionType = '-'
      if (questionData.questionTypeDisplayName) {
        questionType = questionData.questionTypeDisplayName
      } else if (questionData.questionType?.typeName) {
        questionType = questionData.questionType.typeName
      } else if (questionData.questionType?.displayName) {
        questionType = questionData.questionType.displayName
      } else if (questionData.type?.typeName) {
        questionType = questionData.type.typeName
      } else if (questionData.typeName) {
        questionType = questionData.typeName
      } else if (questionData.type) {
        questionType = typeof questionData.type === 'string' ? questionData.type : questionData.type.toString()
      } else if (questionData.questionTypeKey) {
        questionType = questionData.questionTypeKey
      } else if (questionData.questionType?.typeKey) {
        questionType = questionData.questionType.typeKey
      }
      
      // Initialize variables for options processing
      let questionOptions = []
      let correctOptionKey = null
      
      if (optionsData && Array.isArray(optionsData) && optionsData.length > 0) {
        // Options from API - map with index to determine option key (A, B, C, D)
        questionOptions = optionsData.map((opt, index) => {
          const optionKey = String.fromCharCode(65 + index) // A, B, C, D based on index
          const isCorrect = opt.isCorrect === true || opt.is_correct === true || opt.isCorrect === 1
          
          // Track the correct option key
          if (isCorrect && !correctOptionKey) {
            correctOptionKey = optionKey
          }
          
          return {
            optionKey: optionKey,
            optionText: opt.optionText || opt.text || opt.optionValue || '',
            isCorrect: isCorrect
          }
        })
      } else if (questionData.options && Array.isArray(questionData.options)) {
        // Options embedded in question data
        questionOptions = questionData.options.map((opt, index) => {
          const optionKey = opt.optionKey || String.fromCharCode(65 + index)
          const isCorrect = opt.isCorrect === true || opt.is_correct === true || opt.isCorrect === 1
          
          if (isCorrect && !correctOptionKey) {
            correctOptionKey = optionKey
          }
          
          return {
            optionKey: optionKey,
            optionText: opt.optionText || opt.text || opt.optionValue || '',
            isCorrect: isCorrect
          }
        })
      } else {
        // Try to extract options from individual fields
        const optionFields = [
          { key: 'A', field: 'optionA' },
          { key: 'B', field: 'optionB' },
          { key: 'C', field: 'optionC' },
          { key: 'D', field: 'optionD' }
        ]
        
        optionFields.forEach(({ key, field }) => {
          if (questionData[field]) {
            questionOptions.push({ 
              optionKey: key, 
              optionText: questionData[field],
              isCorrect: false // Will be determined by correctOption match
            })
          }
        })
      }
      
      // If we have a correctOption from question data but haven't found it yet, use it
      if (!correctOptionKey && questionData.correctOption) {
        correctOptionKey = String(questionData.correctOption).toUpperCase().trim()
      } else if (!correctOptionKey && questionData.correctAnswer) {
        correctOptionKey = String(questionData.correctAnswer).toUpperCase().trim()
      }
      
      // Update isCorrect flag for options if we have correctOptionKey
      if (correctOptionKey) {
        questionOptions = questionOptions.map(opt => ({
          ...opt,
          isCorrect: opt.optionKey?.toUpperCase() === correctOptionKey.toUpperCase() || opt.isCorrect
        }))
      }
      
      // Determine correct option key from options if not already set
      if (!correctOptionKey) {
        const correctOpt = questionOptions.find(opt => opt.isCorrect)
        if (correctOpt) {
          correctOptionKey = correctOpt.optionKey
        }
      }
      
      // If still no correctOptionKey, try to get it from questionData
      if (!correctOptionKey) {
        correctOptionKey = questionData.correctOption || questionData.correctAnswer
        if (correctOptionKey) {
          correctOptionKey = String(correctOptionKey).toUpperCase().trim()
        }
      }
      
      // Transform question data
      const transformedQuestion = {
        id: questionData.questionId || questionData.id,
        text: questionData.questionText || questionData.text,
        type: questionType,
        category: questionData.category?.categoryName || questionData.categoryName || questionData.category,
        difficulty: questionData.difficulty?.displayName || questionData.difficulty?.difficultyKey || questionData.difficultyName || questionData.difficulty,
        correctOption: correctOptionKey || questionData.correctOption || questionData.correctAnswer
      }
      
      setQuestion(transformedQuestion)
      setOptions(questionOptions)
    } catch (err) {
      console.error('Failed to load question:', err)
      setError(err.message || 'Failed to load question')
    } finally {
      setLoading(false)
    }
  }
  
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-center p-8">
          <LoadingSpinner />
        </div>
      </div>
    )
  }
  
  if (error || !question) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <div className="text-center py-8">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">Question Not Found</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              {error || 'The requested question could not be found.'}
            </p>
            <Button onClick={() => navigate('/admin/questions')}>Back to Questions</Button>
          </div>
        </Card>
      </div>
    )
  }
  
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-4">
        <Button variant="outline" onClick={() => navigate('/admin/questions')}>
          ← Back to Questions
        </Button>
      </div>
      
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Question Preview</h1>
          <Button 
            className="mt-2 sm:mt-0" 
            onClick={() => navigate(`/admin/questions/${question.id}/edit`)}
          >
            Edit Question
          </Button>
        </div>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Question ID</h3>
            <p className="text-slate-900 dark:text-slate-100 mb-4">{question.id}</p>
            <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Question Text</h3>
            <p className="text-slate-900 dark:text-slate-100">{question.text}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</h3>
              <p className="text-slate-900 dark:text-slate-100">{question.category || '-'}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Difficulty</h3>
              <p className="text-slate-900 dark:text-slate-100 capitalize">{question.difficulty || '-'}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Type</h3>
              <p className="text-slate-900 dark:text-slate-100">{question.type || '-'}</p>
            </div>
          </div>
          
          {options.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-3">Options</h2>
              <div className="space-y-3">
                {options.map((option, index) => {
                  const optionKey = option.optionKey || String.fromCharCode(65 + index)
                  const optionText = option.optionText || option.optionValue || option.text || ''
                  const isCorrect = option.isCorrect === true || 
                                   question.correctOption?.toUpperCase() === optionKey?.toUpperCase() ||
                                   question.correctOption?.toUpperCase() === option.optionKey?.toUpperCase()
                  
                  return (
                    <div 
                      key={index}
                      className={`flex items-start p-4 rounded-lg border-2 transition-all ${
                        isCorrect 
                          ? 'border-green-500 bg-green-50 dark:bg-green-900/20 shadow-md' 
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50'
                      }`}
                    >
                      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mr-3 font-bold ${
                        isCorrect
                          ? 'bg-green-500 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                      }`}>
                        {optionKey}
                      </div>
                      <div className="flex-1">
                        <p className={`text-slate-900 dark:text-slate-100 ${isCorrect ? 'font-medium' : ''}`}>
                          {optionText}
                        </p>
                      </div>
                      {isCorrect && (
                        <div className="flex-shrink-0 ml-3 flex items-center gap-2">
                          <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="text-green-600 dark:text-green-400 font-semibold">Correct Answer</span>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
          
          {question.correctOption && (
            <div className="mt-4 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h3 className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">Correct Answer</h3>
                  <p className="text-blue-900 dark:text-blue-100 uppercase font-bold text-xl">
                    Option {question.correctOption}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}