import React, { useCallback, useState, useEffect, useRef } from 'react'
import Timer from '../../common/Timer.jsx'
import ProgressBar from '../../common/ProgressBar.jsx'
import WarningPopup from '../../common/WarningPopup.jsx'
import Button from '../../common/Button.jsx'
import { useProctoring } from '../../../hooks/useProctoring.js'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getAttemptStatus, getAttemptQuestions, submitAnswer, submitAttempt, autoSubmitAttempt, getMonitoringStatus, getQuizTimerRemaining, recordSnapshot, triggerFaceComparison } from '../../../api/attemptService.js'
import { getAssignmentById } from '../../../api/assignmentService.js'
import { getQuizPolicy } from '../../../api/attemptService.js'
import { recordViolation } from '../../../api/attemptService.js'

export default function QuizPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const attemptId = searchParams.get('attemptId')
  const candidateId = searchParams.get('candidateId')
  
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [allQuestions, setAllQuestions] = useState([]) 
  const [totalQuestions, setTotalQuestions] = useState(0)
  const [selectedOptionId, setSelectedOptionId] = useState(null)
  const [timeLeft, setTimeLeft] = useState(null) 
  const [timerLoaded, setTimerLoaded] = useState(false) 
  const [showTimeWarning, setShowTimeWarning] = useState(false) 
  const [currentIndex, setCurrentIndex] = useState(0)
  
  const [maxWarnings, setMaxWarnings] = useState(3) 
  const [warningCount, setWarningCount] = useState(0)
  const [criticalViolationCount, setCriticalViolationCount] = useState(0)
  const [tabSwitchCount, setTabSwitchCount] = useState(0)
  const [lastWarningCount, setLastWarningCount] = useState(0)
  const [ended, setEnded] = useState(false)
  const [showWarning, setShowWarning] = useState(false)
  const [warningMessage, setWarningMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [allowBacktracking, setAllowBacktracking] = useState(true) 
  const [isFullscreen, setIsFullscreen] = useState(false) 
  const fullscreenExitedRef = useRef(false)
  const wasFullscreenRef = useRef(false) // Track if we were in fullscreen before 
  
  const { videoRef, webcamActive, error: proctoringError, streamRef } = useProctoring(
    attemptId,
    candidateId,
    true 
  )

  // Ensure video stream is attached when video element becomes available
  // Use polling since refs don't trigger re-renders
  useEffect(() => {
    if (!webcamActive) {
      console.debug('Webcam not active, skipping stream attachment check')
      return
    }

    // Check if video has stream, if not try to attach from streamRef or get new one
    const checkAndAttachStream = async () => {
      if (!videoRef.current) {
        return
      }

      const video = videoRef.current
      
      // First, try to use stream from streamRef if available
      if (streamRef && streamRef.current && (!video.srcObject || video.srcObject !== streamRef.current)) {
        console.log('Attaching stream from streamRef to video element...')
        video.srcObject = streamRef.current
        try {
          await video.play()
          console.log('Stream from streamRef attached and playing', {
            hasStream: !!video.srcObject,
            tracks: video.srcObject ? video.srcObject.getVideoTracks().length : 0,
            videoWidth: video.videoWidth,
            videoHeight: video.videoHeight
          })
          return // Success, exit early
        } catch (playErr) {
          console.warn('Stream attached but play failed:', playErr.message)
        }
      }
      
      // If video doesn't have a stream, try to get a new one
      if (!video.srcObject || !video.srcObject.getVideoTracks().length) {
        console.log('Video element found without stream in QuizPage, attempting to get new stream...', {
          hasSrcObject: !!video.srcObject,
          tracks: video.srcObject ? video.srcObject.getVideoTracks().length : 0
        })
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user' },
            audio: false
          })
          
          if (stream && stream.getVideoTracks().length > 0) {
            video.srcObject = stream
            try {
              await video.play()
              console.log('New stream attached and playing in QuizPage', {
                hasStream: !!video.srcObject,
                tracks: video.srcObject.getVideoTracks().length,
                videoWidth: video.videoWidth,
                videoHeight: video.videoHeight
              })
            } catch (playErr) {
              console.warn('Stream attached but play failed:', playErr.message)
            }
          }
        } catch (err) {
          console.error('Failed to get stream for video element:', err)
        }
      } else {
        console.log('Video element already has stream attached', {
          tracks: video.srcObject.getVideoTracks().length,
          videoWidth: video.videoWidth,
          videoHeight: video.videoHeight
        })
      }
    }

    // Check immediately
    checkAndAttachStream()

    // Poll periodically to ensure stream is attached
    const interval = setInterval(() => {
      if (videoRef.current && (!videoRef.current.srcObject || !videoRef.current.srcObject.getVideoTracks().length)) {
        console.log('Periodic check: Video needs stream, attempting to attach...')
        checkAndAttachStream()
      }
    }, 2000) // Check every 2 seconds
    
    return () => {
      clearInterval(interval)
    }
  }, [webcamActive, streamRef]) // Depend on webcamActive and streamRef

  useEffect(() => {
    if (!attemptId || !candidateId) {
      setError('Missing attempt ID or candidate ID. Please use the link from your email.')
      setLoading(false)
      return
    }

    const initializeQuiz = async () => {
      try {
        setLoading(true)
        setError(null)

        const attemptStatus = await getAttemptStatus(attemptId)
        
        try {
          const timerInfo = await getQuizTimerRemaining(attemptId)
          if (timerInfo && timerInfo.remainingSeconds !== undefined) {
            const remainingSeconds = Math.max(0, timerInfo.remainingSeconds)
            setTimeLeft(remainingSeconds)
            setTimerLoaded(true)
            
            // Only check for timeout after timer is loaded - timeout handling is done in syncTimer effect
            // This prevents false warnings on initial load
          } else if (attemptStatus.timer && attemptStatus.timer.remainingSeconds !== undefined) {
            const remainingSeconds = Math.max(0, attemptStatus.timer.remainingSeconds)
            setTimeLeft(remainingSeconds)
            setTimerLoaded(true)
          } else {
            console.warn('No timer info available, setting timer as loaded with default')
            setTimerLoaded(true)
          }
        } catch (timerErr) {
          console.warn('Could not fetch timer from backend:', timerErr)
          setTimerLoaded(true)
        }

        try {
          const assignmentId = attemptStatus.assignmentId
          if (assignmentId) {
            const assignment = await getAssignmentById(assignmentId)
            const quizId = assignment.quizId || assignment.quiz?.quizId
            if (quizId) {
              try {
                const policyResponse = await getQuizPolicy(quizId)
                if (policyResponse && policyResponse.policy) {
                  const policy = policyResponse.policy
                  setAllowBacktracking(policy.allowBacktracking ?? true)
                  const policyMaxWarnings = policy.maxWarningsBeforeAutoSubmit ?? policy.maxWarnings ?? 3
                  setMaxWarnings(policyMaxWarnings)
                }
              } catch (policyErr) {
                console.warn('Could not fetch quiz policy, using defaults:', policyErr)
              }
            }
          }
        } catch (err) {
          console.warn('Could not fetch assignment or policy, using defaults:', err)
        }
        
        try {
          const monitoringStatus = await getMonitoringStatus(attemptId, { candidateId })
          if (monitoringStatus) {
            const warningCountFromBackend = monitoringStatus.warningCount || 0
            const criticalViolationCountFromBackend = monitoringStatus.criticalViolationCount || 0
            setWarningCount(warningCountFromBackend)
            setCriticalViolationCount(criticalViolationCountFromBackend)
            if (monitoringStatus.isAutoSubmitTriggered) {
              console.warn('Auto-submit triggered by backend, submitting quiz...')
            }
          }
        } catch (err) {
          console.warn('Could not fetch monitoring status:', err)
        }

        
        const storedStartData = localStorage.getItem(`quiz_start_${attemptId}`)
        const storedProgress = localStorage.getItem(`quiz_progress_${attemptId}`)
        let questionsLoaded = false
        let restoredIndex = 0
        
        // Restore progress (current question index) if available
        if (storedProgress) {
          try {
            const progress = JSON.parse(storedProgress)
            restoredIndex = progress.currentIndex || 0
            console.log('Restoring quiz progress - current index:', restoredIndex)
          } catch (err) {
            console.warn('Error parsing stored progress:', err)
          }
        }
        
        if (storedStartData) {
          try {
            const startData = JSON.parse(storedStartData)
            
            if (startData.questions && Array.isArray(startData.questions) && startData.questions.length > 0) {
              const validQuestions = startData.questions.filter(q => q && (q.options || q.questionText || q.text))
              
              if (validQuestions.length > 0) {
                setAllQuestions(validQuestions)
                setTotalQuestions(validQuestions.length)
                questionsLoaded = true
                
                if (startData.policy) {
                  setAllowBacktracking(startData.policy.allowBacktracking ?? true)
                  setMaxWarnings(startData.policy.maxWarnings ?? 3)
                }
                
                // Don't overwrite timer from backend - use backend timer which is already set above
                // Timer is already loaded from backend, so we don't need to set it from localStorage
                
                // Restore to the saved question index, or first question if index is invalid
                const questionIndex = Math.min(restoredIndex, validQuestions.length - 1)
                const questionToShow = validQuestions[questionIndex] || validQuestions[0]
                setCurrentQuestion(questionToShow)
                setCurrentIndex(questionIndex)
                
                if (questionToShow.selectedOptionId) {
                  setSelectedOptionId(questionToShow.selectedOptionId)
                }
                
                console.log(`Restored quiz state - Question ${questionIndex + 1} of ${validQuestions.length}`)
                
              } else {
                console.warn('No valid questions found in stored data')
              }
            }
          } catch (err) {
            console.warn('Error parsing stored start data:', err)
          }
        }

        if (!questionsLoaded) {
          try {
            console.log('Questions not in localStorage, fetching from backend for resume...')
            const questions = await getAttemptQuestions(attemptId, candidateId)
            
            if (questions && typeof questions === 'object' && !Array.isArray(questions)) {
              if (questions.error || questions.message) {
                console.error('Backend returned error:', questions.error || questions.message)
                setError(questions.message || questions.error || 'Questions not found. Please start the quiz from the beginning.')
                return
              }
            }
            
            if (questions && Array.isArray(questions) && questions.length > 0) {
              const validQuestions = questions.filter(q => q && (q.questionId || q.id) && (q.options || q.questionText || q.text))
              
              if (validQuestions.length > 0) {
                setAllQuestions(validQuestions)
                setTotalQuestions(validQuestions.length)
                
                const resumeData = {
                  questions: validQuestions,
                  attemptId: attemptId,
                  policy: attemptStatus.policy,
                  durationMinutes: attemptStatus.durationMinutes,
                  durationSeconds: attemptStatus.durationSeconds
                }
                localStorage.setItem(`quiz_start_${attemptId}`, JSON.stringify(resumeData))
                
                if (attemptStatus.policy) {
                  setAllowBacktracking(attemptStatus.policy.allowBacktracking ?? true)
                  setMaxWarnings(attemptStatus.policy.maxWarnings ?? 3)
                }
                
                // Restore to saved question index if available, otherwise start from first
                const questionIndex = Math.min(restoredIndex, validQuestions.length - 1)
                const questionToShow = validQuestions[questionIndex] || validQuestions[0]
                setCurrentQuestion(questionToShow)
                setCurrentIndex(questionIndex)
                
                if (questionToShow.selectedOptionId) {
                  setSelectedOptionId(questionToShow.selectedOptionId)
                }
                
                questionsLoaded = true
                console.log(`Successfully loaded questions from backend - Resuming at question ${questionIndex + 1} of ${validQuestions.length}`)
              } else {
                console.error('No valid questions in response:', questions)
                setError('Questions not found. Please start the quiz from the beginning.')
              }
            } else {
              console.error('Invalid questions response:', questions)
              setError('Questions not found. Please start the quiz from the beginning.')
            }
          } catch (fetchErr) {
            console.error('Failed to fetch questions from backend:', fetchErr)
            const errorMessage = fetchErr.message || fetchErr.response?.data?.message || fetchErr.response?.data?.error || 'Questions not found. Please start the quiz from the beginning.'
            setError(errorMessage)
          }
        }
      } catch (err) {
        console.error('Error initializing quiz:', err)
        setError(err.message || 'Failed to load quiz. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    initializeQuiz()
  }, [attemptId, candidateId])

  const fetchQuestion = async (questionIndex) => {
    if (!attemptId || !candidateId) {
      return
    }

    try {
      setError(null)

      if (allQuestions && allQuestions.length > 0) {
        if (questionIndex >= 0 && questionIndex < allQuestions.length) {
          const question = allQuestions[questionIndex]
          setCurrentQuestion(question)
          setCurrentIndex(questionIndex)
          
          // Save progress to localStorage
          try {
            localStorage.setItem(`quiz_progress_${attemptId}`, JSON.stringify({
              currentIndex: questionIndex,
              lastUpdated: Date.now()
            }))
          } catch (err) {
            console.warn('Failed to save quiz progress:', err)
          }
          
          if (question.selectedOptionId) {
            setSelectedOptionId(question.selectedOptionId)
          } else {
            setSelectedOptionId(null)
          }
        } else {
          setError(`Question index ${questionIndex} is out of range. Total questions: ${allQuestions.length}`)
        }
      } else {
        const storedStartData = localStorage.getItem(`quiz_start_${attemptId}`)
        if (storedStartData) {
          try {
            const startData = JSON.parse(storedStartData)
            if (startData.questions && Array.isArray(startData.questions) && startData.questions.length > 0) {
              setAllQuestions(startData.questions)
              setTotalQuestions(startData.questions.length)
              
              if (questionIndex >= 0 && questionIndex < startData.questions.length) {
                const question = startData.questions[questionIndex]
                setCurrentQuestion(question)
                setCurrentIndex(questionIndex)
                
                if (question.selectedOptionId) {
                  setSelectedOptionId(question.selectedOptionId)
                } else {
                  setSelectedOptionId(null)
                }
              } else {
                setError(`Question index ${questionIndex} is out of range. Total questions: ${startData.questions.length}`)
              }
            } else {
              setError('No questions found in stored data. Please restart the quiz.')
            }
          } catch (err) {
            console.error('Error parsing stored data:', err)
            setError('Failed to load quiz questions. Please restart the quiz.')
          }
        } else {
          setError('Questions not found. Please start the quiz from the beginning.')
        }
      }
    } catch (err) {
      console.error('Error fetching question:', err)
      setError(err.message || 'Failed to load question. Please try again.')
    }
  }

  const handleOptionSelect = (optionId) => {
    setSelectedOptionId(optionId)
  }

  const handleNext = async () => {
    if (ended) {
      navigate(`/thank-you?attemptId=${attemptId}`)
      return
    }
    if (!currentQuestion || !selectedOptionId) {
      setError('Please select an answer before proceeding.')
      return
    }

    try {
      await submitAnswer({
        attemptId: attemptId,
        questionId: currentQuestion.originalQuestionId || currentQuestion.questionId,
        selectedOptionId: selectedOptionId
      })

      const nextIndex = currentIndex + 1
      if (nextIndex < totalQuestions) {
        await fetchQuestion(nextIndex)
        // Progress is saved in fetchQuestion
      } else {
        setCurrentIndex(nextIndex)
        // Save progress for last question
        try {
          localStorage.setItem(`quiz_progress_${attemptId}`, JSON.stringify({
            currentIndex: nextIndex,
            lastUpdated: Date.now()
          }))
        } catch (err) {
          console.warn('Failed to save quiz progress:', err)
        }
      }
    } catch (err) {
      console.error('Error submitting answer:', err)
      const msg = err.message || ''
      if (msg.toLowerCase().includes('already ended')) {
        setEnded(true)
        localStorage.removeItem(`quiz_start_${attemptId}`)
        navigate(`/thank-you?attemptId=${attemptId}`)
      } else {
        setError(err.message || 'Failed to save answer. Please try again.')
      }
    }
  }

  const handlePrev = async () => {
    if (!allowBacktracking) {
      setError('Backtracking is disabled for this quiz. You cannot go back to previous questions.')
      return
    }
    if (currentIndex > 0) {
      await fetchQuestion(currentIndex - 1)
    }
  }

  const handleSubmit = useCallback(async () => {
    if (submitting) return
    if (ended) {
      navigate(`/thank-you?attemptId=${attemptId}`)
      return
    }

    try {
      setSubmitting(true)
      setError(null)

      if (currentQuestion && selectedOptionId) {
        await submitAnswer({
          attemptId: attemptId,
          questionId: currentQuestion.originalQuestionId || currentQuestion.questionId,
          selectedOptionId: selectedOptionId
        })
      }

      await submitAttempt(attemptId)

      localStorage.removeItem(`quiz_start_${attemptId}`)
      setEnded(true)
      navigate(`/thank-you?attemptId=${attemptId}`)
    } catch (err) {
      console.error('Error submitting quiz:', err)
      const msg = err.message || ''
      if (msg.toLowerCase().includes('already ended')) {
        setEnded(true)
        localStorage.removeItem(`quiz_start_${attemptId}`)
        navigate(`/thank-you?attemptId=${attemptId}`)
      } else {
        setError(err.message || 'Failed to submit quiz. Please try again.')
      }
      setSubmitting(false)
    }
  }, [submitting, currentQuestion, selectedOptionId, attemptId, navigate, ended])

  useEffect(() => {
    handleSubmitRef.current = handleSubmit
  }, [handleSubmit])

  useEffect(() => {
    if (!attemptId || !candidateId) return

    const pollMonitoringStatus = async () => {
      try {
        const monitoringStatus = await getMonitoringStatus(attemptId, { candidateId })
        if (monitoringStatus) {
          const newWarningCount = monitoringStatus.warningCount || 0
          const newCriticalViolationCount = monitoringStatus.criticalViolationCount || 0
          const maxWarningsThreshold = monitoringStatus.maxWarningsBeforeAutoSubmit || maxWarnings
          
          // Check if warning count increased (new violation detected)
          if (newWarningCount > lastWarningCount && newWarningCount < maxWarningsThreshold) {
            const remainingWarnings = Math.max(0, maxWarningsThreshold - newWarningCount)
            
            // Get the latest warning to determine violation type
            const warnings = monitoringStatus.warnings || []
            const latestWarning = warnings[warnings.length - 1]
            const violationType = latestWarning?.violationKey || 'UNKNOWN'
            
            let warningText = 'Warning: Violation detected.'
            if (violationType === 'FACE_MISMATCH') {
              warningText = 'Warning: Face mismatch detected.'
            } else if (violationType === 'TAB_SWITCH') {
              warningText = 'Warning: You have switched tabs.'
            }
            
            setWarningMessage(`${warningText} ${remainingWarnings} more warning(s) will result in automatic submission.`)
            setShowWarning(true)
            setTimeout(() => {
              setShowWarning(false)
            }, 5000)
          }
          
          setWarningCount(newWarningCount)
          setCriticalViolationCount(newCriticalViolationCount)
          setLastWarningCount(newWarningCount)
          
          // Determine latest violation type (if any warnings exist)
          const warnings = monitoringStatus.warnings || []
          const latestWarning = warnings[warnings.length - 1]
          const latestViolationKey = latestWarning?.violationKey || null
          const isFaceMismatchLatest = latestViolationKey === 'FACE_MISMATCH'

          const reachedWarningLimit = newWarningCount >= maxWarningsThreshold
          const reachedCriticalLimit = newCriticalViolationCount >= maxWarningsThreshold

          // For face mismatch, only warning limit should trigger auto-submit (allow up to 3)
          // For other violations, either warning limit or critical limit can trigger
          const shouldAutoSubmit = monitoringStatus.isAutoSubmitTriggered
            || (isFaceMismatchLatest ? reachedWarningLimit : (reachedWarningLimit || reachedCriticalLimit))

          // Check if auto-submit should be triggered
          if (shouldAutoSubmit && !submitting) {
            console.warn('Auto-submit should be triggered - checking if backend already auto-submitted', {
              newWarningCount,
              newCriticalViolationCount,
              maxWarningsThreshold,
              latestViolationKey,
              isAutoSubmitTriggered: monitoringStatus.isAutoSubmitTriggered
            })
            
            // Check if backend already auto-submitted
            setTimeout(async () => {
              try {
                const attemptStatus = await getAttemptStatus(attemptId)
                if (attemptStatus.endTime) {
                  // Quiz already ended (either auto-submitted or manually submitted)
                  console.log('Quiz already ended, redirecting...', attemptStatus)
                  localStorage.removeItem(`quiz_start_${attemptId}`)
                  setEnded(true)
                  navigate(`/thank-you?attemptId=${attemptId}`)
                } else {
                  // Backend hasn't auto-submitted yet, trigger it from frontend
                  console.log('Backend has not auto-submitted yet, calling auto-submit endpoint')
                  setWarningMessage(`Maximum warnings reached. Quiz will be automatically submitted.`)
                  setShowWarning(true)
                  setSubmitting(true)
                  await autoSubmitAttempt(attemptId)
                  localStorage.removeItem(`quiz_start_${attemptId}`)
                  setEnded(true)
                  navigate(`/thank-you?attemptId=${attemptId}`)
                }
              } catch (err) {
                console.error('Error checking attempt status or auto-submitting:', err)
                setSubmitting(false)
              }
            }, 100)
          }
        }
      } catch (err) {
        console.warn('Could not fetch monitoring status:', err)
      }
    }

    const interval = setInterval(pollMonitoringStatus, 5000)
    pollMonitoringStatus()

    return () => clearInterval(interval)
  }, [attemptId, candidateId, submitting, maxWarnings, lastWarningCount, ended, navigate])

  useEffect(() => {
    if (!attemptId || submitting || !timerLoaded) return 

    const syncTimer = async () => {
      try {
        const timerInfo = await getQuizTimerRemaining(attemptId)
        if (timerInfo && timerInfo.remainingSeconds !== undefined) {
          const remainingSeconds = Math.max(0, timerInfo.remainingSeconds)
          if (timeLeft === null || Math.abs(timeLeft - remainingSeconds) > 2) {
            setTimeLeft(remainingSeconds)
          }
          
          if (timerInfo.hasTimedOut || remainingSeconds <= 0) {
            console.warn('Timer expired, auto-submitting quiz...')
            if (!submitting) {
              handleSubmit()
            }
          }
        }
      } catch (err) {
        console.warn('Could not sync timer with backend:', err)
      }
    }

    const interval = setInterval(syncTimer, 10000)

    return () => clearInterval(interval)
  }, [attemptId, submitting, handleSubmit, timerLoaded, timeLeft])

  useEffect(() => {
    if (timeLeft !== null && timeLeft <= 10 && timeLeft > 0) {
      setShowTimeWarning(true)
      setWarningMessage(`Warning: Only ${timeLeft} second${timeLeft !== 1 ? 's' : ''} remaining! Quiz will be automatically submitted when time expires.`)
      
      const timer = setTimeout(() => {
        setShowTimeWarning(false)
      }, 3000)
      
      return () => clearTimeout(timer)
    } else if (timeLeft !== null && timeLeft > 10) {
      setShowTimeWarning(false)
    }
  }, [timeLeft])

  const handleSubmitRef = useRef()
  
  const tabSwitchCountRef = useRef(0)
  
  useEffect(() => {
    if (!attemptId || !candidateId) {
      return
    }

    const handleVisibilityChange = async () => {
      if (document.hidden) {
        try {
          // Try to record violation, but don't fail if it errors
          try {
            await recordViolation({
              attemptId: parseInt(attemptId),
              candidateId: parseInt(candidateId),
              violationKey: 'TAB_SWITCH',
              description: 'Candidate switched tabs during quiz'
            })
          } catch (violationErr) {
            console.warn('Failed to record violation (will continue to show warning):', violationErr)
          }
          
          tabSwitchCountRef.current += 1
          const newTabSwitchCount = tabSwitchCountRef.current
          setTabSwitchCount(newTabSwitchCount)
          
          try {
            const monitoringStatus = await getMonitoringStatus(attemptId, { candidateId })
            if (monitoringStatus) {
              const backendWarningCount = monitoringStatus.warningCount || 0
              const backendCriticalViolationCount = monitoringStatus.criticalViolationCount || 0
              const backendMaxWarnings = monitoringStatus.maxWarningsBeforeAutoSubmit || maxWarnings
              
              // Use local count if backend is not tracking properly
              const updatedWarningCount = Math.max(backendWarningCount, newTabSwitchCount)
              setWarningCount(updatedWarningCount)
              setCriticalViolationCount(backendCriticalViolationCount)
              
              console.log('Tab switch detected - warning count:', {
                backendWarningCount,
                localTabSwitchCount: newTabSwitchCount,
                updatedWarningCount,
                backendMaxWarnings,
                localMaxWarnings: maxWarnings,
                isAutoSubmitTriggered: monitoringStatus.isAutoSubmitTriggered
              })
              
              // Check if max warnings reached (either backend flag or local count check)
              if (monitoringStatus.isAutoSubmitTriggered || updatedWarningCount >= backendMaxWarnings) {
                console.warn('Auto-submit triggered due to max warnings reached', {
                  updatedWarningCount,
                  backendMaxWarnings,
                  isAutoSubmitTriggered: monitoringStatus.isAutoSubmitTriggered
                })
                setWarningMessage(`Maximum warnings reached. Quiz will be automatically submitted.`)
                setShowWarning(true)
                setSubmitting(true)
                setTimeout(async () => {
                  try {
                    // Use auto-submit endpoint to ensure autoSubmitted flag is set correctly
                    await autoSubmitAttempt(attemptId)
                    localStorage.removeItem(`quiz_start_${attemptId}`)
                    navigate(`/thank-you?attemptId=${attemptId}`)
                  } catch (err) {
                    console.error('Auto-submit error:', err)
                    // If auto-submit fails, check if backend already auto-submitted
                    try {
                      const status = await getAttemptStatus(attemptId)
                      if (status.endTime) {
                        localStorage.removeItem(`quiz_start_${attemptId}`)
                        navigate(`/thank-you?attemptId=${attemptId}`)
                      } else {
                        setSubmitting(false)
                      }
                    } catch (statusErr) {
                      console.error('Failed to check attempt status:', statusErr)
                      setSubmitting(false)
                    }
                  }
                }, 1000)
              } else {
                // Always show warning on tab switch (even if this is first warning)
                const remainingWarnings = Math.max(0, backendMaxWarnings - updatedWarningCount)
                setWarningMessage(`Warning: You have switched tabs. ${remainingWarnings} more warning(s) will result in automatic submission.`)
                setShowWarning(true)
                
                setTimeout(() => {
                  setShowWarning(false)
                }, 5000)
              }
            }
          } catch (err) {
            console.error('Failed to fetch monitoring status after tab switch:', err)
            // Still show warning even if monitoring status fetch fails
            setWarningMessage(`Warning: You have switched tabs during the quiz.`)
            setShowWarning(true)
            
            setTimeout(() => {
              setShowWarning(false)
            }, 5000)
          }
        } catch (err) {
          console.error('Failed to handle tab switch:', err)
          // Fallback: show warning anyway
          setWarningMessage(`Warning: You have switched tabs during the quiz.`)
          setShowWarning(true)
          
          setTimeout(() => {
            setShowWarning(false)
          }, 5000)
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [attemptId, candidateId, maxWarnings])

  useEffect(() => {
    const checkFullscreen = () => {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      )
      setIsFullscreen(isCurrentlyFullscreen)
      wasFullscreenRef.current = isCurrentlyFullscreen
      
      if (!isCurrentlyFullscreen) {
        console.warn('Quiz page loaded but not in fullscreen mode - this should not happen')
      } else {
        console.log('Fullscreen detected on page load')
      }
    }
    
    checkFullscreen()
    
    const timeoutId = setTimeout(checkFullscreen, 500)
    
    // Also check when fullscreen changes
    const handleFullscreenCheck = () => {
      checkFullscreen()
    }
    
    document.addEventListener('fullscreenchange', handleFullscreenCheck)
    document.addEventListener('webkitfullscreenchange', handleFullscreenCheck)
    document.addEventListener('mozfullscreenchange', handleFullscreenCheck)
    document.addEventListener('MSFullscreenChange', handleFullscreenCheck)
    
    return () => {
      clearTimeout(timeoutId)
      document.removeEventListener('fullscreenchange', handleFullscreenCheck)
      document.removeEventListener('webkitfullscreenchange', handleFullscreenCheck)
      document.removeEventListener('mozfullscreenchange', handleFullscreenCheck)
      document.removeEventListener('MSFullscreenChange', handleFullscreenCheck)
    }
  }, [])

  useEffect(() => {
    if (!attemptId || !candidateId || submitting) {
      return
    }

    const handleFullscreenChange = async () => {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      )

      // Check if fullscreen was exited (we were in fullscreen before, but not now)
      const wasFullscreen = wasFullscreenRef.current
      
      // Update ref before state to avoid race conditions
      wasFullscreenRef.current = isCurrentlyFullscreen
      
      // Update state
      setIsFullscreen(isCurrentlyFullscreen)

      // If we were in fullscreen and now we're not, and we haven't already handled this exit
      if (!isCurrentlyFullscreen && wasFullscreen && !fullscreenExitedRef.current && !submitting) {
        console.warn('Fullscreen exited - recording critical violation and auto-submitting')
        fullscreenExitedRef.current = true 

        try {
          await recordViolation({
            attemptId: parseInt(attemptId),
            candidateId: parseInt(candidateId),
            violationKey: 'FULL_SCREEN_EXIT',
            description: 'Candidate exited fullscreen mode during quiz - Critical violation triggered',
            deviceInfo: navigator.userAgent
          })

          console.warn('Fullscreen exit violation recorded - quiz will be auto-submitted')

          setWarningMessage('Critical Violation: Fullscreen mode was exited. The quiz will be automatically submitted.')
          setShowWarning(true)
          
          setTimeout(async () => {
            try {
              setSubmitting(true)
              await handleSubmitRef.current()
              
              setTimeout(() => {
                navigate(`/thank-you?attemptId=${attemptId}&reason=fullscreen_exit`)
              }, 1000)
            } catch (err) {
              console.error('Error submitting quiz after fullscreen exit:', err)
              setSubmitting(true)
              navigate(`/thank-you?attemptId=${attemptId}&reason=fullscreen_exit`)
            }
          }, 2000)
        } catch (error) {
          console.error('Error recording fullscreen exit violation:', error)
          setSubmitting(true)
          setTimeout(() => {
            handleSubmit()
          }, 2000)
        }
      } else if (isCurrentlyFullscreen) {
        // Fullscreen entered - reset exit flag
        fullscreenExitedRef.current = false
        wasFullscreenRef.current = true
      }
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
    document.addEventListener('mozfullscreenchange', handleFullscreenChange)
    document.addEventListener('MSFullscreenChange', handleFullscreenChange)

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange)
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange)
    }
  }, [attemptId, candidateId, isFullscreen, submitting, handleSubmit])

  // Function to wait for video to be ready and playing
  const waitForVideoReady = (video, maxWaitTime = 5000, checkInterval = 200) => {
    return new Promise((resolve, reject) => {
      const startTime = Date.now()
      let timeoutId = null
      let intervalId = null
      let metadataHandler = null
      let playingHandler = null
      let canPlayHandler = null
      let playAttempted = false
      
      const cleanup = () => {
        if (timeoutId) clearTimeout(timeoutId)
        if (intervalId) clearInterval(intervalId)
        if (metadataHandler && video) {
          video.removeEventListener('loadedmetadata', metadataHandler)
        }
        if (playingHandler && video) {
          video.removeEventListener('playing', playingHandler)
        }
        if (canPlayHandler && video) {
          video.removeEventListener('canplay', canPlayHandler)
        }
      }
      
      const checkReady = async () => {
        // Ensure video has a stream
        if (!video.srcObject || !video.srcObject.getVideoTracks().length) {
          // Check if we've exceeded max wait time
          if (Date.now() - startTime >= maxWaitTime) {
            cleanup()
            reject(new Error('Video has no active stream'))
            return
          }
          return
        }
        
        // Try to play video if it's paused (required for some browsers to get frames)
        if (video.paused && !playAttempted) {
          playAttempted = true
          try {
            await video.play()
          } catch (err) {
            // Some browsers may block autoplay, but video might still work
            console.debug('Video play() failed (may be blocked by browser):', err.message)
          }
        }
        
        // Check if video has valid dimensions and is ready
        const hasDimensions = video.videoWidth > 0 && video.videoHeight > 0
        const isReady = video.readyState >= video.HAVE_CURRENT_DATA || video.readyState >= video.HAVE_METADATA
        const hasStream = video.srcObject && video.srcObject.getVideoTracks().length > 0
        const trackEnabled = video.srcObject.getVideoTracks()[0]?.enabled !== false
        
        // Video is ready if it has dimensions, is ready, has stream, and track is enabled
        // We don't require it to be playing, as paused videos can still be captured
        if (hasDimensions && isReady && hasStream && trackEnabled) {
          cleanup()
          resolve(true)
          return
        }
        
        // Check if we've exceeded max wait time
        if (Date.now() - startTime >= maxWaitTime) {
          cleanup()
          reject(new Error(`Video not ready: dimensions=${hasDimensions}, ready=${isReady}, stream=${hasStream}, trackEnabled=${trackEnabled}`))
          return
        }
      }
      
      // If video is already ready, resolve immediately
      if (video.videoWidth > 0 && video.videoHeight > 0 && 
          video.readyState >= video.HAVE_METADATA &&
          video.srcObject && video.srcObject.getVideoTracks().length > 0) {
        // Still try to play it
        if (video.paused) {
          video.play().catch(() => {})
        }
        cleanup()
        resolve(true)
        return
      }
      
      // Wait for various events that indicate video is ready
      metadataHandler = () => {
        checkReady()
      }
      
      playingHandler = () => {
        checkReady()
      }
      
      canPlayHandler = () => {
        checkReady()
      }
      
      video.addEventListener('loadedmetadata', metadataHandler)
      video.addEventListener('playing', playingHandler)
      video.addEventListener('canplay', canPlayHandler)
      
      // Start checking at intervals
      intervalId = setInterval(checkReady, checkInterval)
      
      // Set timeout for max wait time
      timeoutId = setTimeout(() => {
        cleanup()
        reject(new Error('Video not ready within timeout'))
      }, maxWaitTime)
      
      // Start initial check
      checkReady()
    })
  }

  // Function to capture snapshot from video element
  const captureSnapshot = useCallback(async () => {
    console.log('captureSnapshot called', {
      hasVideoRef: !!videoRef.current,
      attemptId: !!attemptId,
      candidateId: !!candidateId,
      submitting,
      webcamActive
    })
    
    if (!videoRef.current || !attemptId || !candidateId || submitting || !webcamActive) {
      console.log('captureSnapshot: Early return - conditions not met')
      return
    }

    try {
      const video = videoRef.current
      console.log('Video element found, checking readiness...', {
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight,
        readyState: video.readyState,
        hasStream: !!video.srcObject,
        streamTracks: video.srcObject ? video.srcObject.getVideoTracks().length : 0
      })
      
      // Wait for video to be ready (with longer timeout for periodic captures)
      try {
        console.log('Waiting for video to be ready...')
        await waitForVideoReady(video, 5000) // Wait up to 5 seconds
        console.log('Video is ready for capture')
      } catch (err) {
        // Only log warning, don't fail completely - video might become ready later
        console.warn('Video not ready for snapshot capture:', err.message)
        return
      }
      
      // Final check: ensure video has dimensions (readyState check is less strict since we already waited)
      if (!video.videoWidth || !video.videoHeight) {
        console.warn('Video has no dimensions after wait, skipping snapshot', {
          videoWidth: video.videoWidth,
          videoHeight: video.videoHeight
        })
        return
      }
      
      // Ensure video has a stream - if not, try to get it from streamRef or getUserMedia
      if (!video.srcObject || !video.srcObject.getVideoTracks().length) {
        console.warn('Video has no active stream, attempting to attach stream...', {
          hasSrcObject: !!video.srcObject,
          tracks: video.srcObject ? video.srcObject.getVideoTracks().length : 0,
          hasStreamRef: !!(streamRef && streamRef.current)
        })
        
        // First, try to use stream from streamRef if available
        if (streamRef && streamRef.current && streamRef.current.getVideoTracks().length > 0) {
          console.log('Using stream from streamRef')
          video.srcObject = streamRef.current
          try {
            await video.play()
            console.log('Stream from streamRef attached and playing')
          } catch (playErr) {
            console.warn('Stream attached but play failed:', playErr.message)
          }
        } else {
          // Try to get stream from getUserMedia
          try {
            const stream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: 'user' },
              audio: false
            })
            
            if (stream && stream.getVideoTracks().length > 0) {
              video.srcObject = stream
              await video.play()
              console.log('New stream obtained and attached to video element')
            } else {
              console.warn('Failed to get video stream')
              return
            }
          } catch (err) {
            console.error('Failed to re-initialize video stream:', err)
            return
          }
        }
        
        // Verify stream is now attached
        if (!video.srcObject || !video.srcObject.getVideoTracks().length) {
          console.warn('Stream attachment failed, skipping snapshot')
          return
        }
      }
      
      console.log('All checks passed, capturing snapshot...')

      // Create canvas element
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      
      // Draw video frame to canvas
      const ctx = canvas.getContext('2d')
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      
      // Convert canvas to base64 image
      const base64Image = canvas.toDataURL('image/jpeg', 0.8)
      
      // Remove data URL prefix if present
      const base64Data = base64Image.includes(',') 
        ? base64Image.split(',')[1] 
        : base64Image
      
      // Send snapshot to backend
      console.log('Sending periodic snapshot to backend...', {
        attemptId: parseInt(attemptId),
        candidateId: parseInt(candidateId),
        imageSize: base64Data.length,
        violationType: 'PERIODIC_SNAPSHOT'
      })
      
      try {
        const response = await recordSnapshot({
          attemptId: parseInt(attemptId),
          candidateId: parseInt(candidateId),
          image: base64Data,
          violationType: 'PERIODIC_SNAPSHOT'
        })
        
        console.log('Snapshot captured and saved successfully:', response)
        
        // Trigger face comparison after snapshot is saved
        console.log('Triggering face comparison...')
        const faceComparisonResult = await triggerFaceComparison(parseInt(attemptId), parseInt(candidateId))
        console.log('Face comparison result:', faceComparisonResult)
        
        // Check for new warnings immediately after face comparison
        setTimeout(async () => {
          try {
            const monitoringStatus = await getMonitoringStatus(attemptId, { candidateId })
            if (monitoringStatus) {
              const newWarningCount = monitoringStatus.warningCount || 0
              const maxWarningsThreshold = monitoringStatus.maxWarningsBeforeAutoSubmit || maxWarnings
              
              // Check if warning count increased
              if (newWarningCount > warningCount) {
                // Get the latest warning
                const warnings = monitoringStatus.warnings || []
                const latestWarning = warnings[warnings.length - 1]
                const violationType = latestWarning?.violationKey || 'UNKNOWN'
                
                if (violationType === 'FACE_MISMATCH') {
                  console.log('Face mismatch warning detected!')
                  setWarningCount(newWarningCount)
                  setLastWarningCount(newWarningCount)
                  
                  if (newWarningCount >= maxWarningsThreshold) {
                    // Max reached: show final warning briefly, then auto-submit
                    setWarningMessage('Maximum warnings reached. Quiz will be automatically submitted.')
                    setShowWarning(true)
                    setSubmitting(true)
                    setEnded(true)
                    setTimeout(async () => {
                      await autoSubmitAttempt(attemptId)
                      localStorage.removeItem(`quiz_start_${attemptId}`)
                      navigate(`/thank-you?attemptId=${attemptId}`)
                    }, 1000)
                  } else {
                    // Show intermediate warning
                    const remainingWarnings = Math.max(0, maxWarningsThreshold - newWarningCount)
                    setWarningMessage(`Warning: Face mismatch detected. ${remainingWarnings} more warning(s) will result in automatic submission.`)
                    setShowWarning(true)
                    setTimeout(() => {
                      setShowWarning(false)
                    }, 5000)
                  }
                }
              }
            }
          } catch (err) {
            console.error('Error checking for face mismatch warnings:', err)
          }
        }, 1000)
      } catch (err) {
        console.error('Failed to send snapshot to backend:', err)
        throw err // Re-throw to be caught by outer catch
      }
    } catch (err) {
      console.error('Failed to capture snapshot:', err)
      // Don't show error to user, just log it
    }
  }, [attemptId, candidateId, submitting, webcamActive, warningCount, maxWarnings, navigate, lastWarningCount])

  // Capture snapshots every 10 seconds during quiz
  // This effect should run when webcam/timer are ready; do not block on fullscreen
  useEffect(() => {
    // Don't start if essential conditions aren't met
    if (!attemptId || !candidateId || submitting) {
      console.debug('Snapshot interval not started - missing essential conditions:', {
        attemptId: !!attemptId,
        candidateId: !!candidateId,
        submitting
      })
      return
    }

    // Prefer fullscreen but don't block snapshot capture if not in fullscreen
    if (!isFullscreen) {
      console.warn('Snapshot interval starting without fullscreen - snapshots will still capture')
    }

    // Wait for timer and webcam to be ready, but don't block on currentQuestion
    // We can capture snapshots even if question isn't loaded yet
    if (!timerLoaded || !webcamActive) {
      console.debug('Snapshot interval waiting for timer/webcam:', {
        timerLoaded,
        webcamActive
      })
      return
    }

    console.log('Starting periodic snapshot capture interval (webcam/timer ready)')

    // Wait for video element to be available and ready, then capture
    const waitForVideoAndCapture = async () => {
      if (!videoRef.current) {
        console.debug('Video ref not available yet, will retry on next interval')
        return
      }
      
      try {
        // Use the waitForVideoReady function which handles all the checks
        await waitForVideoReady(videoRef.current, 8000) // Wait up to 8 seconds for initial snapshot
        // Video is ready, capture snapshot
        await captureSnapshot()
      } catch (err) {
        // Don't log as warning - this is expected if video isn't ready yet
        console.debug('Initial snapshot skipped - video not ready:', err.message)
        // The periodic interval will keep trying
      }
    }

    // Capture first snapshot after giving video more time to initialize
    // Reduce delay when fullscreen is just entered
    const initialTimeout = setTimeout(() => {
      console.log('Initial snapshot timeout triggered')
      waitForVideoAndCapture()
    }, 3000) // Wait 3 seconds for video to be fully ready before first capture

    // Then capture every 10 seconds
    const interval = setInterval(() => {
      // Check current fullscreen state directly (not from closure)
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      )
      
      // Capture as long as not submitting/ended and video is available; fullscreen preferred but not required
      const shouldCapture = !submitting
        && !ended
        && videoRef.current
        && webcamActive
      console.log('Interval triggered - checking conditions:', {
        submitting,
        isFullscreenState: isFullscreen,
        isCurrentlyFullscreen,
        hasVideoRef: !!videoRef.current,
        webcamActive,
        warningCount,
        criticalViolationCount,
        maxWarnings,
        ended,
        shouldCapture
      })
      
      if (shouldCapture) {
        console.log('Interval triggered - attempting to capture snapshot', { isCurrentlyFullscreen })
        captureSnapshot()
      } else {
        console.warn('Interval triggered but conditions not met - skipping capture', {
          submitting,
          webcamActive,
          isCurrentlyFullscreen,
          hasVideoRef: !!videoRef.current,
          warningCount,
          criticalViolationCount,
          maxWarnings,
          ended
        })
      }
    }, 10000) // 10 seconds = 10000 milliseconds

    return () => {
      console.log('Cleaning up snapshot interval')
      clearTimeout(initialTimeout)
      clearInterval(interval)
    }
  }, [attemptId, candidateId, submitting, timerLoaded, webcamActive, isFullscreen, captureSnapshot, ended])

  if (loading && !currentQuestion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">Loading quiz...</p>
        </div>
      </div>
    )
  }

  if (error && !currentQuestion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 max-w-md">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-2">Error</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>Reload Page</Button>
          </div>
        </div>
      </div>
    )
  }

  const displayIndex = currentIndex + 1

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      {showWarning && warningMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <div className="bg-amber-50 text-amber-800 border border-amber-200 shadow-md rounded-lg px-4 py-3 text-sm max-w-xl">
            {warningMessage}
          </div>
        </div>
      )}
      <div className="max-w-3xl mx-auto">
        {/* Hidden video element for proctoring */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{ display: 'none' }}
        />
        
        {/* Proctoring Status Indicator */}
        <div className="mb-4 flex items-center justify-end gap-2 text-xs">
          <div className={`flex items-center gap-1 px-2 py-1 rounded ${webcamActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'}`}>
            <div className={`w-2 h-2 rounded-full ${webcamActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span>Camera</span>
          </div>
        </div>
        

        {/* Header message */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Welcome to Testmian Assessment</h1>
          <p className="text-lg text-slate-600 dark:text-slate-300">All the Best for Your Test!</p>
        </div>
        
        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/30">
            <p className="text-sm">⚠️ {error}</p>
          </div>
        )}
        
        {/* Proctoring Error Message */}
        {proctoringError && (
          <div className="mb-4 p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800/30">
            <p className="text-sm">⚠️ {proctoringError}</p>
          </div>
        )}
        
        {/* Warning Popup at the top */}
        {(showWarning || showTimeWarning) && (
          <div className="mb-6">
            <WarningPopup 
              show={showWarning || showTimeWarning} 
              message={warningMessage}
              onClose={() => {
                setShowWarning(false)
                setShowTimeWarning(false)
              }}
            />
          </div>
        )}
        
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl px-4 py-2 shadow-sm">
              {timerLoaded && timeLeft !== null ? (
                <Timer seconds={timeLeft} onTick={setTimeLeft} onComplete={handleSubmit} />
              ) : (
                <div className="rounded-lg bg-white/70 dark:bg-slate-800 px-3 py-1 text-sm shadow-soft">
                  Time Left: <span className="font-semibold text-primary-700 dark:text-primary-300">Loading...</span>
                </div>
              )}
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-xl px-4 py-2 shadow-sm">
              <div className="text-sm text-slate-700 dark:text-slate-300">
                Warnings: <span className="font-semibold text-yellow-600 dark:text-yellow-400">{warningCount}</span>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-xl px-4 py-2 shadow-sm">
              <div className="text-sm text-slate-700 dark:text-slate-300">
                Critical: <span className="font-semibold text-red-600 dark:text-red-400">{criticalViolationCount}</span>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl px-4 py-2 shadow-sm">
            <div className="text-sm text-slate-700 dark:text-slate-300">
              Question <span className="font-semibold">{displayIndex}</span> of <span className="font-semibold">{totalQuestions || '...'}</span>
            </div>
          </div>
        </div>
        
        <ProgressBar value={displayIndex} max={totalQuestions || 1} className="mb-6" />
        
        {currentQuestion && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 sm:p-8">
            {loading && (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-slate-600 dark:text-slate-400">Loading question...</p>
              </div>
            )}
            
            {!loading && (
              <>
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Question {displayIndex}</h2>
                  <p className="mt-2 text-slate-600 dark:text-slate-400 whitespace-pre-wrap">
                    {currentQuestion.questionText || currentQuestion.question || 'No question text available'}
                  </p>
                </div>
                
                {currentQuestion.options && currentQuestion.options.length > 0 && (
                  <div className="space-y-3">
                    {currentQuestion.options.map((option, idx) => (
                      <label 
                        key={option.optionId || idx} 
                        className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                          selectedOptionId === option.optionId 
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                        }`}
                      >
                        <input 
                          type="radio" 
                          name={`question-${currentQuestion.questionId}`}
                          value={option.optionId}
                          checked={selectedOptionId === option.optionId}
                          onChange={() => handleOptionSelect(option.optionId)}
                          className="h-5 w-5 text-blue-600 focus:ring-blue-500" 
                        />
                        <span className="text-slate-700 dark:text-slate-300 flex-1">
                          {option.optionText || option.text || option.label || `Option ${idx + 1}`}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
                
                <div className="mt-8 flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
                  <Button 
                    variant="outline" 
                    onClick={handlePrev}
                    disabled={currentIndex === 0 || loading || !allowBacktracking}
                    className="flex-1 py-3 dark:border-slate-600 dark:text-slate-300 disabled:opacity-50"
                    title={!allowBacktracking ? 'Backtracking is disabled for this quiz' : ''}
                  >
                    Previous
                  </Button>
                  {displayIndex < totalQuestions ? (
                    <Button 
                      onClick={handleNext}
                      disabled={!selectedOptionId || loading}
                      className="flex-1 py-3 disabled:opacity-50"
                    >
                      {loading ? 'Loading...' : 'Next'}
                    </Button>
                  ) : (
                    <Button 
                      onClick={handleSubmit}
                      disabled={submitting || loading}
                      className="flex-1 py-3 disabled:opacity-50"
                    >
                      {submitting ? 'Submitting...' : 'Submit Quiz'}
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
        
        <div className="text-center mt-6">
          <p className="text-sm text-slate-600 dark:text-slate-400">Stay focused and do not switch tabs.</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Your progress is saved automatically.</p>
        </div>
      </div>
    </div>
  )
}
