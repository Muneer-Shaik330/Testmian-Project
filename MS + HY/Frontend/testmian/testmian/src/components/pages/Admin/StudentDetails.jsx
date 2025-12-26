import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Card from '../../layout/Card.jsx'
import Button from '../../common/Button.jsx'
import { useAuth } from '../../../contexts/AuthContext.jsx'
import { getCandidatesWithStatus } from '../../../api/analyticsService.js'
import { getAssignmentsByCandidateId } from '../../../api/assignmentService.js'
import { getLatestRecords } from '../../../api/analyticsService.js'
import { getAttemptViolations, getAttemptSnapshots } from '../../../api/attemptService.js'
import api from '../../../api/api.js'

export default function StudentDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [student, setStudent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchStudentDetails = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Fetch candidate information
        const candidatesData = await getCandidatesWithStatus()
        const candidate = candidatesData.find(c => 
          String(c.id || c.userId || c.candidate_id) === String(id)
        )
        
        if (!candidate) {
          setError('Candidate not found')
          setLoading(false)
          return
        }
        
        // Fetch candidate's quiz attempts
        let attempts = []
        try {
          const allAttempts = await getLatestRecords()
          attempts = allAttempts.filter(attempt => 
            String(attempt.candidateId || attempt.candidate_id) === String(id)
          )
        } catch (err) {
          console.warn('Could not fetch attempts:', err)
        }
        
        // Fetch assignments for this candidate
        let assignments = []
        try {
          assignments = await getAssignmentsByCandidateId(id)
        } catch (err) {
          console.warn('Could not fetch assignments:', err)
        }
        
        // Transform attempts into quiz performance data
        const quizzes = await Promise.all(attempts.map(async (attempt, index) => {
          const totalQuestions = attempt.totalQuestions || 0
          const correctAnswers = attempt.correctAnswers || 0
          const percentage = totalQuestions > 0 
            ? ((correctAnswers / totalQuestions) * 100).toFixed(0)
            : 0
          
          // Calculate time taken
          let timeTaken = 'N/A'
          if (attempt.startTime && attempt.endTime) {
            try {
              const start = new Date(attempt.startTime)
              const end = new Date(attempt.endTime)
              const diffMs = end - start
              const diffMinutes = Math.floor(diffMs / 60000)
              const diffSeconds = Math.floor((diffMs % 60000) / 1000)
              timeTaken = diffMinutes > 0 
                ? `${diffMinutes} minutes ${diffSeconds} seconds`
                : `${diffSeconds} seconds`
            } catch (err) {
              console.error('Error calculating time:', err)
            }
          }
          
          // Format dates
          let dateAssigned = 'N/A'
          let dateSolved = 'N/A'
          try {
            if (attempt.startTime) {
              dateAssigned = new Date(attempt.startTime).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })
            }
            if (attempt.endTime) {
              dateSolved = new Date(attempt.endTime).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })
            }
          } catch (err) {
            console.error('Error formatting dates:', err)
          }
          
          // Fetch violations for this attempt
          let tabSwitchCount = 0
          let snapshots = []
          
          if (attempt.attemptId) {
            try {
              // Fetch violations
              const violationsData = await getAttemptViolations(attempt.attemptId, { 
                candidateId: id 
              })
              
              console.log(`Full violations data for attempt ${attempt.attemptId}:`, violationsData)
              
              // Count TAB_SWITCH from both violations and warnings arrays
              // TAB_SWITCH is typically saved as a warning (non-critical violation)
              const violations = violationsData?.violations || []
              const warnings = violationsData?.warnings || []
              const allViolations = [...violations, ...warnings]
              
              console.log(`Violations array:`, violations)
              console.log(`Warnings array:`, warnings)
              
              // Check each violation/warning for TAB_SWITCH
              allViolations.forEach((v, index) => {
                const key = v.violationKey || v.violationType || v.type || ''
                console.log(`Violation/Warning ${index}:`, {
                  violationKey: v.violationKey,
                  violationType: v.violationType,
                  type: v.type,
                  key: key,
                  isTabSwitch: key === 'TAB_SWITCH' || key.toUpperCase() === 'TAB_SWITCH',
                  fullObject: v
                })
              })
              
              // Count TAB_SWITCH from violations and warnings arrays first
              const tabSwitchFromArrays = allViolations.filter(
                v => {
                  const key = v.violationKey || v.violationType || v.type || ''
                  return key === 'TAB_SWITCH' || key.toUpperCase() === 'TAB_SWITCH'
                }
              ).length
              
              // TAB_SWITCH violations are stored as warnings, so use warningCount as primary source
              // Priority: 1) violationsData.warningCount, 2) attempt.warningCount, 3) tabSwitchFromArrays, 4) warnings.length
              if (violationsData?.warningCount != null && violationsData.warningCount > 0) {
                // Use warningCount from violations API (most accurate - counts from database)
                tabSwitchCount = violationsData.warningCount
                console.log(`Using violationsData.warningCount (${violationsData.warningCount}) as tab switch count for attempt ${attempt.attemptId}`)
              } else if (attempt.warningCount != null && attempt.warningCount > 0) {
                // Fallback to warningCount from attempt object
                tabSwitchCount = attempt.warningCount
                console.log(`Using attempt.warningCount (${attempt.warningCount}) as tab switch count for attempt ${attempt.attemptId}`)
              } else if (tabSwitchFromArrays > 0) {
                // Fallback to count from arrays if warningCount is not available
                tabSwitchCount = tabSwitchFromArrays
                console.log(`Using tab switch count from arrays (${tabSwitchFromArrays}) for attempt ${attempt.attemptId}`)
              } else if (warnings.length > 0) {
                // Final fallback: use warnings array length
                tabSwitchCount = warnings.length
                console.log(`Using warnings array length (${warnings.length}) as tab switch count for attempt ${attempt.attemptId}`)
              } else {
                tabSwitchCount = 0
                console.log(`No tab switch count found for attempt ${attempt.attemptId} - all sources returned 0 or empty`)
              }
              
              console.log(`Tab switch count for attempt ${attempt.attemptId}:`, {
                tabSwitchCount,
                violationsCount: violations.length,
                warningsCount: warnings.length,
                warningCountFromAPI: violationsData?.warningCount || 0,
                violationCountFromAPI: violationsData?.violationCount || 0,
                allViolationsCount: allViolations.length,
                rawResponse: violationsData
              })
            } catch (err) {
              console.error(`Could not fetch violations for attempt ${attempt.attemptId}:`, err)
              console.error('Error details:', err.response?.data || err.message)
            }
            
            // Fetch snapshots separately
            try {
              const snapshotData = await getAttemptSnapshots(attempt.attemptId)
              console.log(`Snapshots data for attempt ${attempt.attemptId}:`, snapshotData)
              
              if (Array.isArray(snapshotData) && snapshotData.length > 0) {
                // Extract snapshot URLs from the response - handle different response formats
                snapshots = snapshotData
                  .map(s => {
                    // Handle different snapshot object structures
                    let url = null
                    if (typeof s === 'string') {
                      url = s // Direct URL string
                    } else if (s && typeof s === 'object') {
                      url = s.snapshotUrl || s.url || s.imageUrl || s.snapshot_url || null
                    }
                    
                    // Format URL properly - handle relative paths
                    if (url) {
                      if (url.startsWith('http://') || url.startsWith('https://')) {
                        return url // Already absolute URL
                      } else if (url.startsWith('/')) {
                        return `http://localhost:8084/api${url}` // Prepend base URL for relative paths
                      } else {
                        // Relative path without leading slash
                        return `http://localhost:8084/api/violations/${url}`
                      }
                    }
                    return null
                  })
                  .filter(Boolean) // Remove null/undefined values
                
                console.log(`Extracted ${snapshots.length} snapshot URLs for attempt ${attempt.attemptId}`)
              } else if (attempt.snapshotUrl) {
                // Fallback to attempt's snapshot URL if available
                let snapshotUrl = attempt.snapshotUrl
                // Format the URL properly
                if (!snapshotUrl.startsWith('http://') && !snapshotUrl.startsWith('https://')) {
                  if (snapshotUrl.startsWith('/')) {
                    snapshotUrl = `http://localhost:8084/api${snapshotUrl}`
                  } else {
                    snapshotUrl = `http://localhost:8084/api/violations/${snapshotUrl}`
                  }
                }
                snapshots = [snapshotUrl]
                console.log(`Using fallback snapshot URL from attempt: ${snapshotUrl}`)
              } else {
                console.log(`No snapshots found for attempt ${attempt.attemptId}`)
              }
            } catch (err) {
              console.warn(`Could not fetch snapshots for attempt ${attempt.attemptId}:`, err)
              // Fallback to attempt's snapshot URL if available
              if (attempt.snapshotUrl) {
                let snapshotUrl = attempt.snapshotUrl
                // Format the URL properly
                if (!snapshotUrl.startsWith('http://') && !snapshotUrl.startsWith('https://')) {
                  if (snapshotUrl.startsWith('/')) {
                    snapshotUrl = `http://localhost:8084/api${snapshotUrl}`
                  } else {
                    snapshotUrl = `http://localhost:8084/api/violations/${snapshotUrl}`
                  }
                }
                snapshots = [snapshotUrl]
                console.log(`Using fallback snapshot URL after error: ${snapshotUrl}`)
              }
            }
          }
          
          return {
            id: attempt.attemptId || String(index),
            name: attempt.quizTitle || 'Unknown Quiz',
            score: `${percentage}%`,
            timeTaken: timeTaken,
            dateAssigned: dateAssigned,
            dateSolved: dateSolved,
            attemptId: attempt.attemptId,
            violations: {
              tabSwitchCount: tabSwitchCount,
              snapshots: snapshots
            }
          }
        }))
        
        // Get assigned by information from first assignment if available
        let assignedBy = {
          role: 'admin',
          name: 'Unknown'
        }
        if (assignments.length > 0 && assignments[0].assignedBy) {
          try {
            const adminInfo = await api.get(`/auth/user/${assignments[0].assignedBy}`)
            assignedBy = {
              role: adminInfo.data.role || 'admin',
              name: adminInfo.data.fullName || adminInfo.data.name || 'Unknown'
            }
          } catch (err) {
            console.warn('Could not fetch admin info:', err)
          }
        }
        
        setStudent({
          id: candidate.id || candidate.userId || candidate.candidate_id,
          name: candidate.name || candidate.fullName || 'Unknown',
          email: candidate.email || '',
          status: (candidate.status || 'INACTIVE').toLowerCase(),
          assignedBy: assignedBy,
          quizzes: quizzes
        })
        
        setLoading(false)
      } catch (err) {
        console.error('Error fetching student details:', err)
        setError(err.message || 'Failed to load student details')
        setLoading(false)
      }
    }

    if (id) {
      fetchStudentDetails()
    }
  }, [id])

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
      case 'completed':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    }
  }

  const handleBackToDashboard = () => {
    navigate('/admin/dashboard')
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <div className="text-center py-8">
          <h3 className="text-lg font-medium text-red-600 dark:text-red-400 mb-2">Error</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">{error}</p>
          <Button onClick={handleBackToDashboard}>Back to Dashboard</Button>
        </div>
      </Card>
    )
  }

  if (!student) {
    return (
      <Card>
        <div className="text-center py-8">
          <h3 className="text-lg font-medium text-slate-800 dark:text-slate-100 mb-2">Student Not Found</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">The requested student could not be found.</p>
          <Button onClick={handleBackToDashboard}>Back to Dashboard</Button>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Student Details</h1>
        <Button variant="outline" onClick={handleBackToDashboard}>Back to Dashboard</Button>
      </div>

      {/* Candidate Information */}
      <Card>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-4">Candidate Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-slate-600 dark:text-slate-400">Candidate Name</p>
            <p className="text-slate-800 dark:text-slate-100">{student.name}</p>
          </div>
          <div>
            <p className="text-sm text-slate-600 dark:text-slate-400">Email Address</p>
            <p className="text-slate-800 dark:text-slate-100">{student.email}</p>
          </div>
          <div>
            <p className="text-sm text-slate-600 dark:text-slate-400">Status</p>
            <p className="text-slate-800 dark:text-slate-100">
              <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadgeClass(student.status)}`}>
                {student.status.charAt(0).toUpperCase() + student.status.slice(1)}
              </span>
            </p>
          </div>
        </div>
      </Card>

      {/* Quiz Performance */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Quiz Performance</h2>
        {student.quizzes.map((quiz) => (
          <Card key={quiz.id}>
            <h3 className="text-lg font-medium text-slate-800 dark:text-slate-100 mb-3">{quiz.name}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Score Obtained</p>
                <p className="text-slate-800 dark:text-slate-100">{quiz.score}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Time Taken</p>
                <p className="text-slate-800 dark:text-slate-100">{quiz.timeTaken}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Date Test Assigned</p>
                <p className="text-slate-800 dark:text-slate-100">{quiz.dateAssigned}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Date Test Solved</p>
                <p className="text-slate-800 dark:text-slate-100">{quiz.dateSolved}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Violations Monitoring */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Violations Monitoring</h2>
        {student.quizzes.map((quiz) => (
          <Card key={`violations-${quiz.id}`}>
            <h3 className="text-lg font-medium text-slate-800 dark:text-slate-100 mb-3">{quiz.name}</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Tab Switch Count</p>
                <p className="text-slate-800 dark:text-slate-100">{quiz.violations.tabSwitchCount}</p>
              </div>
              <div>
              </div>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Snapshots</p>
              {quiz.violations.snapshots && quiz.violations.snapshots.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {quiz.violations.snapshots.map((snapshot, index) => (
                    <div key={index} className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                      <img 
                        src={snapshot} 
                        alt={`Snapshot ${index + 1}`} 
                        className="h-24 w-24 object-cover"
                        onError={(e) => {
                          e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjkwJSIgaGVpZ2h0PSI5MCUiIGZpbGw9IiNlMGUwZTAiIHJ4PSI4IiByeT0iOCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPjx0c3Bhbj5JbWFnZTwvdHNwYW4+PHRzcGFuPm5vdDwvdHNwYW4+PHRzcGFuPmF2YWlsYWJsZTwvdHNwYW4+PC90ZXh0Pjwvc3ZnPg=='
                        }}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400 italic">No snapshots available</p>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Assigned Details */}
      <Card>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-4">Assigned Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-slate-600 dark:text-slate-400">Assigned By</p>
            <p className="text-slate-800 dark:text-slate-100">
              {student.assignedBy.role === 'admin' ? 'Admin' : 'SuperAdmin'}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-600 dark:text-slate-400">Name of Assigned Person</p>
            <p className="text-slate-800 dark:text-slate-100">{student.assignedBy.name}</p>
          </div>
        </div>
      </Card>
    </div>
  )
}