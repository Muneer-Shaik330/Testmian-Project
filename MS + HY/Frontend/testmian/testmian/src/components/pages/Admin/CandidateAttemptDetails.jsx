import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import LoadingSpinner from '../../common/LoadingSpinner.jsx'
import SnapshotCarousel from '../../common/SnapshotCarousel.jsx'
import { ArrowLeft, User, Mail, Calendar, Clock, Camera, AlertTriangle, CheckCircle2, XCircle, FileText, Award } from 'lucide-react'
import { getAttemptStatus, getAttemptSnapshots } from '../../../api/attemptService.js'
import { getAssignmentById } from '../../../api/assignmentService.js'
import api from '../../../api/api.js'
import { formatDate, calculateTimeTaken } from '../../../utils/dateUtils.js'

export default function CandidateAttemptDetails() {
  const { attemptId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [attemptDetails, setAttemptDetails] = useState(null)
  const [questions, setQuestions] = useState([])
  const [violations, setViolations] = useState([])
  const [assignment, setAssignment] = useState(null)
  const [showSnapshotZoom, setShowSnapshotZoom] = useState(false)
  const [attemptSnapshots, setAttemptSnapshots] = useState([])

  useEffect(() => {
    if (attemptId) {
      loadAttemptDetails()
    }
  }, [attemptId])

  const loadAttemptDetails = async () => {
    try {
      setLoading(true)
      setError(null)

      // Fetch attempt status
      const status = await getAttemptStatus(attemptId)
      setAttemptDetails(status)

      // Fetch assignment details
      if (status.assignmentId) {
        try {
          const assignmentData = await getAssignmentById(status.assignmentId)
          setAssignment(assignmentData)
        } catch (err) {
          console.warn('Could not fetch assignment:', err)
        }
      }

      // Fetch questions with answers
      try {
        const questionsResponse = await api.get(`/attempts/${attemptId}/questions`)
        // Handle both array and object responses
        const questionsData = Array.isArray(questionsResponse.data) 
          ? questionsResponse.data 
          : (questionsResponse.data?.questions || [])
        setQuestions(questionsData)
      } catch (err) {
        console.error('Could not fetch questions:', err)
        setQuestions([]) // Set empty array on error
      }

      // Fetch violations
      try {
        const violationsResponse = await api.get(`/quiz-monitoring/violations/${attemptId}`, {
          params: { candidateId: status.candidateId || attemptDetails?.candidateId }
        })
        console.log('Violations API response for attempt', attemptId, ':', violationsResponse.data)
        const violationsData = violationsResponse.data || { violations: [], warnings: [] }
        console.log('Setting violations with counts:', {
          violationCount: violationsData.violationCount,
          warningCount: violationsData.warningCount,
          violationsLength: violationsData.violations?.length,
          warningsLength: violationsData.warnings?.length
        })
        setViolations(violationsData)
      } catch (err) {
        console.error('Could not fetch violations:', err)
        // Set empty violations on error to prevent display issues
        setViolations({ violations: [], warnings: [], violationCount: 0, warningCount: 0 })
      }

      // Fetch periodic snapshots
      try {
        const snapshots = await getAttemptSnapshots(attemptId)
        setAttemptSnapshots(snapshots || [])
      } catch (err) {
        console.warn('Could not fetch snapshots:', err)
        setAttemptSnapshots([]) // Set empty array on error
      }
    } catch (err) {
      console.error('Error loading attempt details:', err)
      setError(err.message || 'Failed to load attempt details')
    } finally {
      setLoading(false)
    }
  }


  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="text-center">
          <LoadingSpinner size={40} />
          <p className="mt-4 text-slate-600 dark:text-slate-400">Loading attempt details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
            <XCircle className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-2">Error</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-4">{error}</p>
          <button
            onClick={loadAttemptDetails}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back</span>
          </button>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Attempt Details</h1>
          <div className="w-24"></div> {/* Spacer for centering */}
        </div>

        {/* Candidate Information Card */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center">
            <User className="h-5 w-5 mr-2" />
            Candidate Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Name</p>
              <p className="font-medium text-slate-800 dark:text-slate-100">{attemptDetails?.candidateName || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Email</p>
              <p className="font-medium text-slate-800 dark:text-slate-100">{attemptDetails?.candidateEmail || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Score</p>
              <p className="font-medium text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Award className="h-4 w-4 text-yellow-500" />
                {attemptDetails?.percentage !== undefined 
                  ? `${attemptDetails.percentage.toFixed(2)}%` 
                  : attemptDetails?.totalScore !== undefined && attemptDetails?.totalQuestions
                  ? `${((attemptDetails.totalScore / attemptDetails.totalQuestions) * 100).toFixed(2)}%`
                  : attemptDetails?.totalScore !== undefined
                  ? `${attemptDetails.totalScore.toFixed(2)} marks`
                  : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Attempt Timeline Card */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center">
            <Clock className="h-5 w-5 mr-2" />
            Attempt Timeline
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Assigned Date</p>
              <p className="font-medium text-slate-800 dark:text-slate-100">
                {assignment?.assignedAt ? formatDate(assignment.assignedAt) : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Start Time</p>
              <p className="font-medium text-slate-800 dark:text-slate-100">
                {attemptDetails?.startTime ? formatDate(attemptDetails.startTime) : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">End Time</p>
              <p className="font-medium text-slate-800 dark:text-slate-100">
                {attemptDetails?.endTime ? formatDate(attemptDetails.endTime) : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Time Taken</p>
              <p className="font-medium text-slate-800 dark:text-slate-100">
                {calculateTimeTaken(attemptDetails?.startTime, attemptDetails?.endTime)}
              </p>
            </div>
          </div>
        </div>

        {/* Initial Snapshot Card */}
        {attemptDetails?.snapshotUrl && (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center">
              <Camera className="h-5 w-5 mr-2" />
              Initial Snapshot
            </h2>
            <div className="flex justify-center">
              <img
                src={(() => {
                  const url = attemptDetails.snapshotUrl;
                  if (url.startsWith('http')) {
                    return url; // Already absolute URL
                  } else if (url.startsWith('/')) {
                    return `http://localhost:8084/api${url}`;
                  } else {
                    // Handle relative path like "violations/39/initial_snapshot_1763732065610_d31cf3a4.jpg"
                    return `http://localhost:8084/api/violations/${url}`;
                  }
                })()}
                alt="Initial snapshot"
                className="max-w-md h-auto rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:opacity-90 transition-opacity shadow-md"
                onClick={() => setShowSnapshotZoom(true)}
                onError={(e) => {
                  console.error('Failed to load snapshot image:', attemptDetails.snapshotUrl);
                  e.target.style.display = 'none';
                }}
              />
            </div>
            <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-2">Click image to zoom</p>
          </div>
        )}

        {/* Periodic Snapshots Carousel */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-3">Periodic Snapshots</h2>
          <SnapshotCarousel snapshots={attemptSnapshots} />
        </div>

        {/* Snapshot Zoom Modal */}
        {showSnapshotZoom && attemptDetails?.snapshotUrl && (
          <div
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
            onClick={() => setShowSnapshotZoom(false)}
          >
            <div className="relative max-w-5xl max-h-[90vh]">
              <button
                onClick={() => setShowSnapshotZoom(false)}
                className="absolute top-4 right-4 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 transition-colors z-10"
              >
                <XCircle className="h-6 w-6" />
              </button>
              <img
                src={(() => {
                  const url = attemptDetails.snapshotUrl;
                  if (url.startsWith('http')) {
                    return url; // Already absolute URL
                  } else if (url.startsWith('/')) {
                    return `http://localhost:8084/api${url}`;
                  } else {
                    // Handle relative path like "violations/39/initial_snapshot_1763732065610_d31cf3a4.jpg"
                    return `http://localhost:8084/api/violations/${url}`;
                  }
                })()}
                alt="Initial snapshot (zoomed)"
                className="max-w-full max-h-[90vh] rounded-lg"
                onClick={(e) => e.stopPropagation()}
                onError={(e) => {
                  console.error('Failed to load snapshot image:', attemptDetails.snapshotUrl);
                  e.target.style.display = 'none';
                }}
              />
            </div>
          </div>
        )}

        {/* Violations & Warnings Card */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2" />
            Violations & Warnings
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
              <p className="text-sm text-red-600 dark:text-red-400 mb-1">Critical Violations</p>
              <p className="text-3xl font-bold text-red-700 dark:text-red-300">
                {violations?.violationCount ?? violations?.violations?.length ?? attemptDetails?.monitoring?.violationCount ?? attemptDetails?.violationCount ?? 0}
              </p>
            </div>
            <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 border border-yellow-200 dark:border-yellow-800">
              <p className="text-sm text-yellow-600 dark:text-yellow-400 mb-1">Warnings</p>
              <p className="text-3xl font-bold text-yellow-700 dark:text-yellow-300">
                {violations?.warningCount ?? violations?.warnings?.length ?? attemptDetails?.monitoring?.warningCount ?? attemptDetails?.warningCount ?? 0}
              </p>
            </div>
          </div>
          
          {/* Violations List */}
          {violations.violations && violations.violations.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">Violations List</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                  <thead className="bg-red-50 dark:bg-red-900/20">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-red-700 dark:text-red-300">Violation Type</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-red-700 dark:text-red-300">Timestamp</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-red-700 dark:text-red-300">Description</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                    {violations.violations.map((violation, idx) => (
                      <tr key={idx} className="hover:bg-red-50/50 dark:hover:bg-red-900/10">
                        <td className="px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300">
                          {violation.violationType || violation.violationKey || 'Unknown'}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                          {violation.timestamp ? formatDate(violation.timestamp) : (violation.createdAt ? formatDate(violation.createdAt) : 'N/A')}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                          {violation.description || violation.violationDescription || violation.typeDescription || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          
          {(!violations.violations || violations.violations.length === 0) && (
            <div className="mb-6 text-center py-4 text-slate-500 dark:text-slate-400">
              No violations recorded for this attempt.
            </div>
          )}

          {/* Warnings List */}
          {violations.warnings && violations.warnings.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">Warnings List</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                  <thead className="bg-yellow-50 dark:bg-yellow-900/20">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-yellow-700 dark:text-yellow-300">Warning #</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-yellow-700 dark:text-yellow-300">Violation Type</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-yellow-700 dark:text-yellow-300">Timestamp</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-yellow-700 dark:text-yellow-300">Message</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                    {violations.warnings.map((warning, idx) => (
                      <tr key={idx} className="hover:bg-yellow-50/50 dark:hover:bg-yellow-900/10">
                        <td className="px-4 py-3 text-sm font-medium text-yellow-700 dark:text-yellow-300">
                          {warning.warningNumber || idx + 1}
                          {warning.isFinalWarning && (
                            <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                              Final
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                          {warning.violationType || warning.violationKey || '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                          {warning.violationTimestamp ? formatDate(warning.violationTimestamp) : (warning.createdAt ? formatDate(warning.createdAt) : 'N/A')}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                          {warning.message || warning.violationDescription || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          
          {(!violations.warnings || violations.warnings.length === 0) && (
            <div className="text-center py-4 text-slate-500 dark:text-slate-400">
              No warnings recorded for this attempt.
            </div>
          )}

          {(!violations.violations || violations.violations.length === 0) && 
           (!violations.warnings || violations.warnings.length === 0) && (
            <p className="text-center text-slate-500 dark:text-slate-400 py-4">No violations or warnings recorded</p>
          )}
        </div>

        {/* Questions & Answers Card */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center">
            <FileText className="h-5 w-5 mr-2" />
            Questions & Answers ({questions.length})
          </h2>
          <div className="space-y-6">
            {questions.length > 0 ? (
              questions.map((question, idx) => (
                <div key={idx} className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-5 border border-slate-200 dark:border-slate-600">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                      Q{idx + 1}: {question.questionText || question.text || 'N/A'}
                    </h3>
                    {question.hasCorrectAnswer !== undefined && (
                      <div className={`flex items-center gap-2 ${question.hasCorrectAnswer ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                        {question.hasCorrectAnswer ? (
                          <>
                            <CheckCircle2 className="h-5 w-5" />
                            <span className="text-sm font-medium">Correct</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-5 w-5" />
                            <span className="text-sm font-medium">Incorrect</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  {question.options && question.options.length > 0 && (
                    <div className="space-y-2">
                      {question.options.map((option, optIdx) => (
                        <div
                          key={optIdx}
                          className={`p-3 rounded-lg border ${
                            option.isCorrect
                              ? 'bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700'
                              : option.isSelected
                              ? 'bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700'
                              : 'bg-white dark:bg-slate-600 border-slate-200 dark:border-slate-500'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-slate-800 dark:text-slate-100">
                              {option.optionText || option.text || 'N/A'}
                            </span>
                            <div className="flex items-center gap-2">
                              {option.isCorrect && (
                                <span className="text-xs bg-green-500 text-white px-2 py-1 rounded-full font-medium">
                                  Correct Answer
                                </span>
                              )}
                              {option.isSelected && !option.isCorrect && (
                                <span className="text-xs bg-red-500 text-white px-2 py-1 rounded-full font-medium">
                                  Candidate Selected
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-center text-slate-500 dark:text-slate-400 py-8">No questions available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

