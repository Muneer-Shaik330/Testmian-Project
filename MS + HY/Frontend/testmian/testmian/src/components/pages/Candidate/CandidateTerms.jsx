import React, { useState, useEffect, useRef } from 'react'
import Button from '../../common/Button.jsx'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { saveAttemptSnapshot, startAttemptByAssignment } from '../../../api/attemptService.js'
import { getAssignmentsByCandidateId } from '../../../api/assignmentService.js'
import api from '../../../api/api.js'

export default function CandidateTerms() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [agreed, setAgreed] = useState(false)
  const [cameraPermission, setCameraPermission] = useState('prompt')
  const [capturingSnapshot, setCapturingSnapshot] = useState(false)
  const [savingSnapshot, setSavingSnapshot] = useState(false)
  const [startingQuiz, setStartingQuiz] = useState(false)
  const [snapshotBase64, setSnapshotBase64] = useState(null)
  const [snapshotPreview, setSnapshotPreview] = useState(null)
  const [error, setError] = useState(null)
  const [initializing, setInitializing] = useState(false)
  const [cameraReady, setCameraReady] = useState(false)
  const [permissionsRequested, setPermissionsRequested] = useState(false)
  
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const assignmentIdRef = useRef(null)
  
  const quizId = searchParams.get('quizId')
  const candidateId = searchParams.get('candidateId')
  const assignmentId = searchParams.get('assignmentId')

  const terms = [
    "Camera must remain ON during the entire test",
    "A photo may be captured during the test",
    "If the candidate switches the tab, the test will automatically end",
    "There is a strict time limit for the test",
    "No external assistance or resources may be used during the test",
    "All answers must be submitted before the time limit expires",
    "Violations of these rules may result in disqualification"
  ]

  useEffect(() => {
    if (!quizId || !candidateId) {
      setError('Missing required parameters. Please provide quizId and candidateId.')
      return
    }
    if (assignmentId) {
      assignmentIdRef.current = assignmentId
    }

    checkPermissionStatusAndInitialize()
    
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
    }
  }, [quizId, candidateId, assignmentId])

  const checkPermissionStatusAndInitialize = async () => {
    try {
      let cameraPerm = 'prompt'
      
      if (navigator.permissions && navigator.permissions.query) {
        try {
          const cameraPermissionStatus = await navigator.permissions.query({ name: 'camera' })
          cameraPerm = cameraPermissionStatus.state
          setCameraPermission(cameraPermissionStatus.state)
          cameraPermissionStatus.onchange = () => {
            setCameraPermission(cameraPermissionStatus.state)
            if (cameraPermissionStatus.state === 'granted' && !streamRef.current) {
              initializeMedia()
            }
          }
        } catch (permErr) {
          cameraPerm = 'prompt'
        }
      }

      if (cameraPerm === 'granted') {
        await initializeMedia()
      } else {
        try {
          await initializeMedia()
        } catch (err) {
        }
      }
    } catch (err) {
      setCameraPermission('prompt')
    }
  }

  const initializeMedia = async () => {
    try {
      setInitializing(true)
      setError(null)
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }, 
        audio: false 
      })
      
      setCameraPermission('granted')
      setPermissionsRequested(true)
      
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        
        videoRef.current.onloadedmetadata = () => {
          setCameraReady(true)
          setInitializing(false)
        }
        
        videoRef.current.oncanplay = () => {
          setCameraReady(true)
          setInitializing(false)
        }
        
        videoRef.current.onerror = (e) => {
          console.error('Video error:', e)
          setError('Failed to load video stream. Please refresh the page.')
          setInitializing(false)
          setCameraReady(false)
        }
      } else {
        setInitializing(false)
      }
      
      stream.getVideoTracks().forEach(track => {
        track.onended = () => {
          setCameraPermission('denied')
          setCameraReady(false)
          setError('Camera was disconnected. Please enable your camera and reload the page.')
        }
      })
      
    } catch (error) {
      console.error('Failed to initialize media:', error)
      setInitializing(false)
      setCameraReady(false)
      
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        setCameraPermission('denied')
        setError('Camera permission was denied. Please enable it in your browser settings and click "Grant Permissions" again.')
      } else if (error.name === 'NotFoundError') {
        setError('No camera found. Please connect a device and try again.')
      } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        setError('Camera is being used by another application. Please close other applications and try again.')
      } else {
        setError('Failed to access camera: ' + error.message)
      }
      if (!permissionsRequested) {
        setPermissionsRequested(false)
      }
    }
  }

  const requestPermissions = async () => {
    await initializeMedia()
  }

  const captureSnapshot = async () => {
    if (!videoRef.current || !streamRef.current) {
      setError('Camera stream not available')
      return
    }

    const video = videoRef.current
    
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      setError('Video not ready yet. Please wait a moment.')
      return
    }

    if (video.readyState < 2) {
      setError('Video not loaded yet. Please wait a moment.')
      return
    }

    try {
      setCapturingSnapshot(true)
      setError(null)

      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d')
      
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      
      const base64Image = canvas.toDataURL('image/jpeg', 0.85)
      
      setSnapshotBase64(base64Image)
      setSnapshotPreview(base64Image)
      
      setCapturingSnapshot(false)
    } catch (err) {
      console.error('Error capturing snapshot:', err)
      setCapturingSnapshot(false)
      setError('Failed to capture snapshot: ' + err.message)
    }
  }

  const retakeSnapshot = () => {
    setSnapshotBase64(null)
    setSnapshotPreview(null)
    setError(null)
    
    if (videoRef.current && streamRef.current) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current
      }

      videoRef.current.play().catch(err => {
        console.error('Error playing video after retake:', err)
      })
      
      if (videoRef.current.readyState >= 2) {
        setCameraReady(true)
      }
    } else if (permissionsGranted && streamRef.current) {
      if (videoRef.current) {
        videoRef.current.srcObject = streamRef.current
        videoRef.current.play().catch(err => {
          console.error('Error playing video after retake:', err)
        })
      }
    }
  }

  const requestFullscreen = async () => {
    try {
      const element = document.documentElement
      
      if (document.fullscreenElement || document.webkitFullscreenElement || 
          document.mozFullScreenElement || document.msFullscreenElement) {
        return true
      }

      if (element.requestFullscreen) {
        await element.requestFullscreen()
      } else if (element.webkitRequestFullscreen) {
        await element.webkitRequestFullscreen()
      } else if (element.mozRequestFullScreen) {
        await element.mozRequestFullScreen()
      } else if (element.msRequestFullscreen) {
        await element.msRequestFullscreen()
      } else {
        throw new Error('Fullscreen API is not supported in this browser')
      }

      return new Promise((resolve) => {
        setTimeout(() => {
          const isNowFullscreen = !!(
            document.fullscreenElement ||
            document.webkitFullscreenElement ||
            document.mozFullScreenElement ||
            document.msFullscreenElement
          )
          
          resolve(isNowFullscreen)
        }, 200)
      })
    } catch (error) {
      console.error('Error requesting fullscreen:', error)
      return false
    }
  }

  const handleAgreeAndStart = async () => {
    if (!agreed) {
      setError('Please agree to the terms and conditions.')
      return
    }

    if (!snapshotBase64) {
      setError('Please capture your verification photo first.')
      return
    }

    if (!quizId || !candidateId) {
      setError('Missing required parameters. Please refresh the page.')
      return
    }

    try {
      setError(null)
      
      const fullscreenSuccess = await requestFullscreen()
      
      if (!fullscreenSuccess) {
        setError('Fullscreen is required to start the quiz. Please allow fullscreen and try again.')
        return
      }

      setStartingQuiz(true)
      setSavingSnapshot(true)

      let effectiveAssignmentId = assignmentIdRef.current
      if (!effectiveAssignmentId) {
        try {
          if (!candidateId) {
            throw new Error('Candidate ID is missing. Please use the link from your email.')
          }
          const assignments = await getAssignmentsByCandidateId(candidateId)
          if (!assignments || assignments.length === 0) {
            throw new Error('No assignments found for this candidate. Please contact your administrator.')
          }
          const assignment = assignments.find(a => 
            a.quizId === parseInt(quizId) || a.quiz?.quizId === parseInt(quizId)
          )
          if (assignment) {
            effectiveAssignmentId = assignment.assignmentId || assignment.id
            assignmentIdRef.current = effectiveAssignmentId
          } else {
            throw new Error(`No assignment found for quiz ID ${quizId}. Please use the correct quiz link from your email.`)
          }
        } catch (err) {
          console.error('Failed to fetch assignments:', err)
          if (err.message && err.message.includes('Network error')) {
            throw new Error('Unable to connect to the server. Please check your internet connection and ensure the quiz service is running.')
          }
          throw new Error(err.message || 'Failed to fetch assignment. Please try again or contact your administrator.')
        }
      }
      
      if (!effectiveAssignmentId) {
        throw new Error('Assignment ID is required. Please use the link from your email.')
      }

      const attemptResponse = await startAttemptByAssignment({
        assignmentId: parseInt(effectiveAssignmentId),
        candidateId: parseInt(candidateId)
      })
      
      const attemptId = attemptResponse.attemptId
      if (!attemptId) {
        throw new Error('Failed to start quiz attempt. Please try again.')
      }

      if (attemptResponse.questions || attemptResponse.policy || attemptResponse.snapshotUrl) {
        localStorage.setItem(`quiz_start_${attemptId}`, JSON.stringify({
          questions: attemptResponse.questions || [],
          policy: attemptResponse.policy || { allowBacktracking: true, maxWarnings: 3 },
          snapshotUrl: attemptResponse.snapshotUrl,
          quizId: attemptResponse.quizId,
          quizTitle: attemptResponse.quizTitle,
          totalQuestions: attemptResponse.totalQuestions || (attemptResponse.questions ? attemptResponse.questions.length : 0),
          durationMinutes: attemptResponse.durationMinutes,
          durationSeconds: attemptResponse.durationSeconds
        }))
      }

      await saveAttemptSnapshot({
        attemptId: parseInt(attemptId),
        candidateId: parseInt(candidateId),
        image: snapshotBase64
      })
      setSavingSnapshot(false)
      setStartingQuiz(false)

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }

      navigate(`/start-quiz?attemptId=${attemptId}${candidateId ? `&candidateId=${candidateId}` : ''}`)
    } catch (err) {
      console.error('Error starting quiz:', err)
      console.error('Error details:', err.response || err)
      setSavingSnapshot(false)
      setStartingQuiz(false)
      
      let errorMessage = err.message || 'Failed to start quiz. Please try again.'
      
      if (err.message && err.message.includes('not yet active')) {
        errorMessage = 'Quiz is not yet active. Please wait until the start time.'
      } else if (err.message && err.message.includes('expired')) {
        errorMessage = 'Quiz time window has expired. Please contact your administrator.'
      } else if (err.message && err.message.includes('not found')) {
        errorMessage = 'Assignment not found. Please use the link from your email.'
      } else if (err.message && err.message.includes('Network error')) {
        errorMessage = 'Network error: Could not connect to server. Please check your connection and try again.'
      }
      
      setError(errorMessage)
    }
  }

  const permissionsGranted = cameraPermission === 'granted'
  const canCapture = permissionsGranted && cameraReady && !initializing && !capturingSnapshot

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-blue-400 dark:to-indigo-400">
            Testmian
          </h1>
          <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
            Assessment Platform
          </p>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Please read and agree to the following terms before starting the quiz
          </p>
        </div>
        
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6 sm:p-8 border border-slate-200/50 dark:border-slate-700/50">
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">Assessment Rules</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                By proceeding, you agree to follow all the rules listed below:
              </p>
            </div>
            
            <ul className="space-y-4">
              {terms.map((term, index) => (
                <li key={index} className="flex items-start">
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 mt-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="ml-4 text-slate-700 dark:text-slate-300 text-base">{term}</span>
                </li>
              ))}
            </ul>
            
            {/* Camera Permissions Section */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-700">
              <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-4">Required Permissions</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-5">
                For proctoring purposes, we need access to your camera. 
                Please grant permission and capture your verification photo.
              </p>
              
              {/* Loading Indicator */}
              {initializing && (
                <div className="mb-5 p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/30">
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-2"></div>
                    <span>Requesting camera access...</span>
                  </div>
                </div>
              )}

              {/* Video Preview - Always render when permissions granted, hide when showing snapshot */}
              {permissionsGranted && (
                <div className="mb-5" style={{ display: snapshotPreview ? 'none' : 'block' }}>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full max-w-md mx-auto rounded-lg border-2 border-green-500"
                    style={{ maxHeight: '300px', objectFit: 'cover' }}
                  />
                </div>
              )}

              {/* Snapshot Preview */}
              {snapshotPreview && (
                <div className="mb-5">
                  <div className="relative w-full max-w-md mx-auto">
                    <img
                      src={snapshotPreview}
                      alt="Verification snapshot"
                      className="w-full rounded-lg border-2 border-green-500"
                      style={{ maxHeight: '300px', objectFit: 'cover' }}
                    />
                    <div className="absolute top-2 right-2 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                      ✓ Captured
                    </div>
                  </div>
                  <p className="text-center text-sm text-green-600 dark:text-green-400 mt-2">
                    Verification photo captured successfully
                  </p>
                </div>
              )}
              
              <div className="mb-5">
                <div className={`p-5 rounded-xl border ${
                  cameraPermission === 'granted' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 
                  cameraPermission === 'denied' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 
                  'border-slate-200 dark:border-slate-700'
                }`}>
                  <div className="flex items-center">
                    <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${
                      cameraPermission === 'granted' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 
                      cameraPermission === 'denied' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' : 
                      'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                    }`}>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="ml-4">
                      <h4 className="font-medium text-slate-800 dark:text-slate-200">Camera Access</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        {cameraPermission === 'granted' ? 'Granted' : 
                         cameraPermission === 'denied' ? 'Denied' : 'Not granted yet'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Grant Permissions Button - Only show if permissions not granted */}
              {!permissionsGranted && (
                <Button 
                  onClick={requestPermissions}
                  disabled={initializing}
                  className="w-full py-3 mb-5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {initializing ? 'Requesting Permission...' : 'Grant Camera Access'}
                </Button>
              )}

              {/* Capture Snapshot Button - Only show if permissions granted and no snapshot */}
              {permissionsGranted && !snapshotPreview && !initializing && (
                <div className="mb-5">
                  <Button 
                    onClick={captureSnapshot}
                    disabled={!canCapture}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-700 hover:from-purple-700 hover:to-pink-800 shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {capturingSnapshot ? 'Capturing...' : '📸 Capture Snapshot'}
                  </Button>
                  {!cameraReady && permissionsGranted && (
                    <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-2">
                      Waiting for camera to be ready...
                    </p>
                  )}
                </div>
              )}

              {/* Retake Snapshot Button - Only show if snapshot exists */}
              {snapshotPreview && (
                <div className="mb-5">
                  <Button 
                    onClick={retakeSnapshot}
                    disabled={savingSnapshot || startingQuiz}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-red-700 hover:from-orange-700 hover:to-red-800 shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    🔄 Retake Snapshot
                  </Button>
                </div>
              )}

              {permissionsGranted && snapshotPreview && (
                <div className="mb-5 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800/30">
                  <div className="flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Verification photo captured. You can proceed to start the quiz.</span>
                  </div>
                </div>
              )}
            </div>
            
            {error && (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/30">
                <div className="flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="font-medium">Error</p>
                    <p className="text-sm mt-1">{error}</p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="pt-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="agree"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  disabled={savingSnapshot || startingQuiz}
                />
                <label htmlFor="agree" className="ml-3 block text-sm text-slate-700 dark:text-slate-300">
                  I agree to follow all the rules and terms listed above
                </label>
              </div>
            </div>
            
            <div className="pt-4">
              <Button 
                onClick={handleAgreeAndStart}
                disabled={!agreed || !snapshotBase64 || savingSnapshot || startingQuiz}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {startingQuiz ? (savingSnapshot ? 'Saving snapshot...' : 'Starting quiz...') : 'Start Quiz (Fullscreen Required)'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
