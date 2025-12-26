import React, { useState, useEffect } from 'react'
import Button from '../../common/Button.jsx'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getQuizDetails } from '../../../api/quizService.js'
import { getAttemptStatus } from '../../../api/attemptService.js'
import { getAssignmentById } from '../../../api/assignmentService.js'

export default function QuizDetails() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [quizDetails, setQuizDetails] = useState(null)

  useEffect(() => {
    const quizId = searchParams.get('quizId')
    const attemptId = searchParams.get('attemptId')

    const fetchQuizDetails = async () => {
      try {
        let effectiveQuizId = quizId

        // If attemptId is provided but quizId is not, fetch quizId from attempt
        if (!effectiveQuizId && attemptId) {
          const attemptStatus = await getAttemptStatus(attemptId)
          const assignmentId = attemptStatus.assignmentId
          
          if (assignmentId) {
            const assignment = await getAssignmentById(assignmentId)
            effectiveQuizId = assignment.quizId || assignment.quiz?.quizId
          }
        }

        if (!effectiveQuizId) {
          setError('Quiz ID is missing. Please provide either quizId or attemptId in the URL.')
          setLoading(false)
          return
        }

        const details = await getQuizDetails(effectiveQuizId)
        setQuizDetails(details)
      } catch (err) {
        setError(err.message || 'Failed to load quiz details')
      } finally {
        setLoading(false)
      }
    }

    fetchQuizDetails()
  }, [searchParams])

  const handleNext = () => {
    const quizId = searchParams.get('quizId')
    const attemptId = searchParams.get('attemptId')
    const candidateId = searchParams.get('candidateId')
    const assignmentId = searchParams.get('assignmentId')
    
    // If attemptId is provided, navigate to start-quiz directly
    if (attemptId) {
      navigate(`/start-quiz?attemptId=${attemptId}${candidateId ? `&candidateId=${candidateId}` : ''}`)
      return
    }
    
    // Otherwise, navigate to candidate-terms (old flow)
    const params = new URLSearchParams()
    if (quizId) params.set('quizId', quizId)
    if (candidateId) params.set('candidateId', candidateId)
    if (assignmentId) params.set('assignmentId', assignmentId)
    
    navigate(`/candidate-terms?${params.toString()}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">Loading quiz details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/40">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-red-800 dark:text-red-300 mb-2">Error</h2>
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
              <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-blue-400 dark:to-indigo-400">
            Quiz Details
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Review the quiz information before starting
          </p>
        </div>

        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-lg p-6 sm:p-8 border border-slate-200/50 dark:border-slate-700/50">
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-2">
                {quizDetails?.quizTitle || 'Quiz'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Total Questions</p>
                    <p className="text-xl font-semibold text-slate-800 dark:text-slate-100">
                      {quizDetails?.totalQuestions ?? 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Total Marks</p>
                    <p className="text-xl font-semibold text-slate-800 dark:text-slate-100">
                      {quizDetails?.totalMarks ?? 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg border border-purple-200 dark:border-purple-800">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Duration</p>
                    <p className="text-xl font-semibold text-slate-800 dark:text-slate-100">
                      {quizDetails?.durationMinutes ? `${quizDetails.durationMinutes} minutes` : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg border border-orange-200 dark:border-orange-800">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-orange-600 dark:text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Max Warnings</p>
                    <p className="text-xl font-semibold text-slate-800 dark:text-slate-100">
                      {quizDetails?.maxWarnings ?? 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Button
                onClick={handleNext}
                className="w-full py-3 rounded-none bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 shadow hover:shadow-md transition-all duration-200"
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

