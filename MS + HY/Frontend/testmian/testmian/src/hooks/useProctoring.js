import { useEffect, useRef, useState, useCallback } from 'react'
import { recordViolation } from '../api/attemptService.js'

export function useProctoring(attemptId, candidateId, enabled = true) {
  const [webcamActive, setWebcamActive] = useState(false)
  const [error, setError] = useState(null)
  
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const lastViolationRef = useRef(0)

  // Report webcam disconnected
  const reportWebcamDisconnected = useCallback(() => {
    if (!attemptId || !candidateId) return
    
    const now = Date.now()
    // Throttle: only report once per 10 seconds
    if (now - lastViolationRef.current < 10000) return
    lastViolationRef.current = now

    console.warn('WEBCAM_DISABLED violation: Reporting to backend...')
    recordViolation({
      attemptId: parseInt(attemptId),
      candidateId: parseInt(candidateId),
      violationKey: 'WEBCAM_DISABLED',
      description: 'Candidate disabled or blocked webcam'
    }).catch(err => {
      console.error('Failed to report webcam violation:', err)
    })
  }, [attemptId, candidateId])


  // Initialize webcam (video only, no audio)
  const initializeMedia = useCallback(async () => {
    if (!enabled || !attemptId || !candidateId) {
      return
    }

    try {
      setError(null)
      
      // Request media access (video only, no audio)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false
      })
      
      streamRef.current = stream
      
      // Setup video
      const videoTrack = stream.getVideoTracks()[0]
      if (videoTrack) {
        // Function to attach stream to video element
        const attachStreamToVideo = async (videoElement) => {
          if (!videoElement || !stream) return
          
          videoElement.srcObject = stream
          console.log('Stream attached to video element', {
            hasStream: !!videoElement.srcObject,
            tracks: videoElement.srcObject ? videoElement.srcObject.getVideoTracks().length : 0
          })
          
          // Ensure video plays (required for some browsers to get frames)
          const playVideo = async () => {
            try {
              if (videoElement && videoElement.paused) {
                await videoElement.play()
                console.log('Video playback started')
              }
            } catch (err) {
              // Some browsers may block autoplay, but video might still work
              console.debug('Video autoplay blocked or failed:', err.message)
            }
          }
          
          // Wait for video metadata to load before setting webcamActive
          const handleLoadedMetadata = async () => {
            videoElement.removeEventListener('loadedmetadata', handleLoadedMetadata)
            // Try to play video after metadata loads
            await playVideo()
            setWebcamActive(true)
            console.log('Video metadata loaded, webcam active')
          }
          
          videoElement.addEventListener('loadedmetadata', handleLoadedMetadata)
          
          // Also set active immediately if already loaded
          if (videoElement.readyState >= videoElement.HAVE_METADATA) {
            playVideo()
            setWebcamActive(true)
            console.log('Video already loaded, webcam active')
          }
        }
        
        if (videoRef.current) {
          await attachStreamToVideo(videoRef.current)
        } else {
          // If videoRef is not available yet, set active anyway (it will be set up later)
          setWebcamActive(true)
          console.log('Video ref not available yet, will attach when available')
        }
        
        // Monitor video track for disconnection
        videoTrack.onended = () => {
          console.warn('Video track ended')
          setWebcamActive(false)
          reportWebcamDisconnected()
        }
      } else {
        console.warn('No video track found in stream')
      }
      
    } catch (err) {
      console.error('Failed to initialize media:', err)
      setError(err.message)
      
      if (err.name === 'NotAllowedError') {
        console.warn('Media access denied by user')
        reportWebcamDisconnected()
      }
    }
  }, [enabled, attemptId, candidateId, reportWebcamDisconnected])

  // Webcam is only used for initial snapshot before quiz starts.
  // During the quiz, webcam stays ON but no snapshots are taken.

  // Ensure stream is attached to video element when it becomes available
  useEffect(() => {
    if (!streamRef.current || !enabled) return
    
    const attachStream = () => {
      // Check if video element exists but doesn't have stream
      if (videoRef.current && streamRef.current) {
        const hasStream = videoRef.current.srcObject && videoRef.current.srcObject === streamRef.current
        const hasTracks = videoRef.current.srcObject && videoRef.current.srcObject.getVideoTracks().length > 0
        
        if (!hasStream || !hasTracks) {
          console.log('Video element found without stream, attaching stream...', {
            hasSrcObject: !!videoRef.current.srcObject,
            streamMatches: videoRef.current.srcObject === streamRef.current,
            tracks: videoRef.current.srcObject ? videoRef.current.srcObject.getVideoTracks().length : 0
          })
          
          videoRef.current.srcObject = streamRef.current
          
          // Try to play video
          if (videoRef.current.paused) {
            videoRef.current.play().catch(err => {
              console.debug('Video play failed:', err.message)
            })
          }
          
          console.log('Stream attached, verifying...', {
            hasStream: !!videoRef.current.srcObject,
            tracks: videoRef.current.srcObject ? videoRef.current.srcObject.getVideoTracks().length : 0
          })
        }
      }
    }
    
    // Try immediately
    attachStream()
    
    // Also try after a delay in case video element isn't ready yet
    const timeout = setTimeout(attachStream, 500)
    const timeout2 = setTimeout(attachStream, 1500)
    const timeout3 = setTimeout(attachStream, 3000)
    
    return () => {
      clearTimeout(timeout)
      clearTimeout(timeout2)
      clearTimeout(timeout3)
    }
  }, [enabled]) // Re-run when enabled changes

  // Also check when videoRef might change (using a polling approach)
  useEffect(() => {
    if (!streamRef.current || !enabled) return
    
    const interval = setInterval(() => {
      if (videoRef.current && streamRef.current) {
        const hasStream = videoRef.current.srcObject && videoRef.current.srcObject === streamRef.current
        const hasTracks = videoRef.current.srcObject && videoRef.current.srcObject.getVideoTracks().length > 0
        
        if (!hasStream || !hasTracks) {
          console.log('Periodic check: Video needs stream, attaching...')
          videoRef.current.srcObject = streamRef.current
          
          if (videoRef.current.paused) {
            videoRef.current.play().catch(() => {})
          }
        }
      }
    }, 2000) // Check every 2 seconds
    
    return () => clearInterval(interval)
  }, [enabled, streamRef.current])

  // Monitor webcam status
  useEffect(() => {
    if (!streamRef.current || !enabled) return

    const videoTrack = streamRef.current.getVideoTracks()[0]
    if (!videoTrack) return

    const checkWebcamStatus = () => {
      if (videoTrack.readyState === 'ended' || !videoTrack.enabled) {
        setWebcamActive(false)
        reportWebcamDisconnected()
      } else {
        setWebcamActive(true)
        
        // Ensure stream is still attached
        if (videoRef.current && (!videoRef.current.srcObject || videoRef.current.srcObject !== streamRef.current)) {
          console.log('Re-attaching stream to video element')
          videoRef.current.srcObject = streamRef.current
        }
      }
    }

    const interval = setInterval(checkWebcamStatus, 2000)
    return () => clearInterval(interval)
  }, [enabled, reportWebcamDisconnected])


  // Initialize on mount
  useEffect(() => {
    if (enabled) {
      initializeMedia()
    }

    return () => {
      // Cleanup
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
    }
  }, [enabled, initializeMedia])

  // Expose streamRef so components can access it if needed
  return {
    videoRef,
    webcamActive,
    error,
    streamRef // Expose streamRef for direct access if needed
  }
}

