import React, { useState, useEffect } from 'react'
import Button from '../../common/Button.jsx'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { getAttemptStatus } from '../../../api/attemptService.js'
import LoadingSpinner from '../../common/LoadingSpinner.jsx'

export default function ThankYouPage() {
  const [searchParams] = useSearchParams()
  const reason = searchParams.get('reason')
  const attemptId = searchParams.get('attemptId')
  const [attemptData, setAttemptData] = useState(null)
  const [loading, setLoading] = useState(true)
  
  // Handle both /thank-you and /candidate/thank-you routes
  const isFullscreenExit = reason === 'fullscreen_exit'

  useEffect(() => {
    const fetchAttemptData = async () => {
      if (attemptId) {
        try {
          setLoading(true)
          const status = await getAttemptStatus(attemptId)
          setAttemptData(status)
        } catch (error) {
          console.error('Failed to fetch attempt data:', error)
        } finally {
          setLoading(false)
        }
      } else {
        setLoading(false)
      }
    }

    fetchAttemptData()
  }, [attemptId])

  // Format time from ISO string or LocalDateTime
  const formatTime = (timeString) => {
    if (!timeString) return 'N/A'
    try {
      const date = new Date(timeString)
      return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      })
    } catch (error) {
      return 'N/A'
    }
  }

  // Format reference ID
  const formatReferenceId = (id) => {
    if (!id) return 'N/A'
    return `#TXM-${id}`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
        <LoadingSpinner />
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-400 dark:to-emerald-400">
            {isFullscreenExit ? 'Quiz Submitted' : 'Thank You!'}
          </h1>
          {isFullscreenExit ? (
            <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 mr-3 flex-shrink-0" />
                <div className="text-left">
                  <p className="text-lg font-semibold text-red-800 dark:text-red-300">
                    Critical Violation: Fullscreen Mode Exited
                  </p>
                  <p className="mt-2 text-sm text-red-700 dark:text-red-400">
                    You exited fullscreen mode during the quiz. As per the quiz policy, this is a critical violation and your quiz has been automatically submitted.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <>
              <p className="mt-4 text-xl text-slate-600 dark:text-slate-300">
                Your assessment has been submitted successfully
              </p>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                Our team will review your responses and contact you soon.
              </p>
            </>
          )}
          
          <div className="mt-8 bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-slate-200/50 dark:border-slate-700/50">
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-600 dark:text-slate-400">Submission Status</span>
                <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-300">
                  Completed
                </span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-600 dark:text-slate-400">Time Submitted</span>
                <span className="text-slate-800 dark:text-slate-200">
                  {formatTime(attemptData?.endTime)}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-slate-600 dark:text-slate-400">Reference ID</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {formatReferenceId(attemptId || attemptData?.attemptId)}
                </span>
              </div>
            </div>
          </div>
          
          <div className="mt-8 text-center">
            <div className="inline-flex items-center rounded-full bg-blue-100 px-4 py-2 text-sm text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              Assessment completed successfully
            </div>
          </div>
          
          <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            <p>You may now close this window.</p>
          </div>
        </div>
      </div>
    </div>
  )
}