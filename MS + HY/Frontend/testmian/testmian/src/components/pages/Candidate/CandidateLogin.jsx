import React, { useState, useEffect } from 'react'
import Button from '../../common/Button.jsx'
import InputField from '../../common/InputField.jsx'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { validateQuizAssignmentMagicLink } from '../../../api/quizService.js'
import { updateCandidateName } from '../../../api/authService.js'

export default function CandidateLogin() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [validating, setValidating] = useState(true)
  const [error, setError] = useState(null)
  const [tokenData, setTokenData] = useState(null)
  const [studentInfo, setStudentInfo] = useState({
    name: ''
  })

  useEffect(() => {
    const token = searchParams.get('token')
    if (!token) {
      setError('No token provided. Please use the link from your email.')
      setValidating(false)
      return
    }

    // Validate token on mount
    const validateToken = async () => {
      try {
        console.log('Validating token:', token)
        const response = await validateQuizAssignmentMagicLink(token)
        console.log('Token validation response:', response)
        
        // Check if token is valid - accept either purpose or status check
        if (response.valid && (response.purpose === 'QUIZ_ASSIGNMENT' || response.status === 'VALID')) {
          // Ensure we have required data
          if (!response.candidateId || !response.quizId) {
            console.error('Missing candidateId or quizId in response:', response)
            setError('Invalid quiz link: Missing required information. Please contact your administrator.')
            return
          }
          
          setTokenData({
            token,
            candidateId: response.candidateId,
            quizId: response.quizId
          })
          // Pre-fill name if available
          if (response.fullName) {
            setStudentInfo({ name: response.fullName })
          }
        } else {
          console.error('Invalid token response:', response)
          setError(response.error || 'Invalid or expired quiz link. Please contact your administrator.')
        }
      } catch (err) {
        console.error('Token validation error:', err)
        setError(err.message || 'Invalid or expired quiz link. Please contact your administrator.')
      } finally {
        setValidating(false)
      }
    }

    validateToken()
  }, [searchParams])

  const handleStudentInfoChange = (field, value) => {
    setStudentInfo(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleStartQuiz = async (e) => {
    e.preventDefault()
    
    if (!tokenData) {
      setError('Invalid token. Please use the link from your email.')
      return
    }

    if (!studentInfo.name || !studentInfo.name.trim()) {
      setError('Please enter your full name')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Update candidate name
      await updateCandidateName({
        candidateId: tokenData.candidateId,
        fullName: studentInfo.name.trim()
      })

      // Navigate to quiz details page with quizId and candidateId
      const params = new URLSearchParams()
      params.set('quizId', tokenData.quizId)
      params.set('candidateId', tokenData.candidateId)
      const quizDetailsUrl = `/quiz-details?${params.toString()}`
      console.log('Navigating to:', quizDetailsUrl)
      navigate(quizDetailsUrl)
    } catch (err) {
      console.error('Error starting quiz:', err)
      setError(err.message || 'Failed to update name. Please try again.')
      setLoading(false)
    }
  }

  if (validating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">Validating quiz link...</p>
        </div>
      </div>
    )
  }

  if (error && !tokenData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/40">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-red-800 dark:text-red-300 mb-2">Invalid Quiz Link</h2>
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-blue-400 dark:to-indigo-400">
            Testmian
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Assessment Platform
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Please enter your details to begin the assessment
          </p>
        </div>
        
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg rounded-xl shadow-lg p-5 sm:p-6 border border-slate-200/50 dark:border-slate-700/50">
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}
          <form onSubmit={handleStartQuiz} className="space-y-4">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Student Information</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Enter your details to proceed with the quiz
              </p>
            </div>
            
            <div className="space-y-3">
              <InputField
                label="Full Name"
                type="text"
                value={studentInfo.name}
                onChange={(e) => handleStudentInfoChange('name', e.target.value)}
                required
                placeholder="Enter your full name"
                className="rounded-none py-2"
                disabled={loading}
              />
            </div>
            
            <div className="pt-3">
              <Button 
                type="submit"
                className="w-full py-2 rounded-none bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 shadow hover:shadow-md transition-all duration-200 text-sm"
                disabled={!studentInfo.name || loading}
              >
                {loading ? 'Processing...' : 'Start Assessment'}
              </Button>
            </div>
          </form>
        </div>
        
        <div className="mt-4 text-center text-xs text-slate-600 dark:text-slate-400">
          <p>By proceeding, you agree to our Terms & Conditions</p>
        </div>
      </div>
    </div>
  )
}