import React, { useState, useEffect } from 'react'
import AnalyticsCard from '../../analytics/AnalyticsCard.jsx'
import Table from '../../layout/Table.jsx'
import Tabs from '../../common/Tabs.jsx'
import SearchBar from '../../common/SearchBar.jsx'
import FilterBar from '../../shared/FilterBar.jsx'
import Pagination from '../../shared/Pagination.jsx'
import LoadingSpinner from '../../common/LoadingSpinner.jsx'
import DailyWeeklyUserActivityChart from '../../analytics/DailyWeeklyUserActivityChart.jsx'
import PeakHoursChart from '../../analytics/PeakHoursChart.jsx'
import { getLatestRecords, getQuestionAnalysis } from '../../../api/analyticsService.js'
import { useNavigate, useSearchParams } from 'react-router-dom'

export default function QuizAnalytics() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState(0)
  const [loading, setLoading] = useState(true)
  const [questionSearch, setQuestionSearch] = useState('')
  const [userSearch, setUserSearch] = useState('')
  const [questionPage, setQuestionPage] = useState(1)
  const [userPage, setUserPage] = useState(1)
  const [summaryData, setSummaryData] = useState({
    totalAttempts: 0,
    averageScore: 0,
    highestScore: 0,
    averageTime: '0:00'
  })
  const [questionAnalysis, setQuestionAnalysis] = useState([])
  const [userAttempts, setUserAttempts] = useState([])
  const [filters, setFilters] = useState({
    dateRange: 'all',
    scoreRange: 'all'
  })

  const [searchParams] = useSearchParams()
  const quizId = searchParams.get('quizId') ? parseInt(searchParams.get('quizId')) : null

  // Load user attempts and question analysis data from API
  useEffect(() => {
    loadUserAttempts()
    loadQuestionAnalysis()
  }, [quizId])

  const loadUserAttempts = async () => {
    try {
      setLoading(true)
      const data = await getLatestRecords()
      
      // Transform data to match the table structure
      const transformedAttempts = (data || []).map(attempt => {
        const totalQuestions = attempt.totalQuestions || 0
        const correctAnswers = attempt.correctAnswers || 0
        const percentage = totalQuestions > 0 
          ? ((correctAnswers / totalQuestions) * 100).toFixed(2) 
          : 0
        
        // Calculate time taken
        let timeTaken = 'N/A'
        if (attempt.startTime && attempt.endTime) {
          try {
            const start = new Date(attempt.startTime)
            const end = new Date(attempt.endTime)
            const diffMs = end - start
            const diffSeconds = Math.floor(diffMs / 1000)
            const minutes = Math.floor(diffSeconds / 60)
            const seconds = diffSeconds % 60
            timeTaken = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`
          } catch (err) {
            console.error('Error calculating time:', err)
          }
        }
        
        // Format date with time
        let attemptDate = 'N/A'
        if (attempt.endTime || attempt.startTime) {
          try {
            const date = new Date(attempt.endTime || attempt.startTime)
            attemptDate = date.toLocaleString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })
          } catch (err) {
            console.error('Error formatting date:', err)
            attemptDate = attempt.endTime || attempt.startTime || 'N/A'
          }
        }
        
        return {
          id: attempt.attemptId,
          candidateId: attempt.candidateId || attempt.candidate_id,
          user: attempt.fullName || attempt.candidateName || 'Unknown',
          email: attempt.candidateEmail || attempt.email || 'N/A',
          quizTitle: attempt.quizTitle || 'Unknown Quiz',
          totalQuestions: totalQuestions,
          correctAnswers: correctAnswers,
          percentage: parseFloat(percentage),
          time: timeTaken,
          date: attemptDate,
          startTime: attempt.startTime,
          endTime: attempt.endTime,
          autoSubmitted: attempt.autoSubmitted || false,
          status: attempt.autoSubmitted ? 'Auto-Submitted' : 'Completed'
        }
      })
      
      setUserAttempts(transformedAttempts)
      
      // Calculate summary statistics from the attempts data
      if (transformedAttempts.length > 0) {
        const totalAttempts = transformedAttempts.length
        const totalPercentage = transformedAttempts.reduce((sum, a) => sum + (a.percentage || 0), 0)
        const averageScore = (totalPercentage / totalAttempts).toFixed(1)
        const highestScore = Math.max(...transformedAttempts.map(a => a.percentage || 0))
        
        // Calculate average time
        let totalSeconds = 0
        let attemptsWithTime = 0
        transformedAttempts.forEach(attempt => {
          if (attempt.startTime && attempt.endTime) {
            try {
              const start = new Date(attempt.startTime)
              const end = new Date(attempt.endTime)
              const diffMs = end - start
              const diffSeconds = Math.floor(diffMs / 1000)
              totalSeconds += diffSeconds
              attemptsWithTime++
            } catch (err) {
              // Skip invalid dates
            }
          }
        })
        
        let averageTime = '0:00'
        if (attemptsWithTime > 0) {
          const avgSeconds = Math.floor(totalSeconds / attemptsWithTime)
          const hours = Math.floor(avgSeconds / 3600)
          const minutes = Math.floor((avgSeconds % 3600) / 60)
          const seconds = avgSeconds % 60
          
          if (hours > 0) {
            averageTime = `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
          } else {
            averageTime = `${minutes}:${seconds.toString().padStart(2, '0')}`
          }
        }
        
        setSummaryData({
          totalAttempts: totalAttempts,
          averageScore: parseFloat(averageScore),
          highestScore: Math.round(highestScore * 100) / 100,
          averageTime: averageTime
        })
      } else {
        setSummaryData({
          totalAttempts: 0,
          averageScore: 0,
          highestScore: 0,
          averageTime: '0:00'
        })
      }

      // Chart data is now loaded separately by chart components

      // Question analysis will be loaded separately
    } catch (err) {
      console.error('Error loading user attempts:', err)
      // Keep default data on error
      const defaultUserAttempts = []
      setUserAttempts(defaultUserAttempts)
    } finally {
      setLoading(false)
    }
  }

  // Load question analysis data from API
  const loadQuestionAnalysis = async () => {
    try {
      setLoading(true)
      const data = await getQuestionAnalysis(quizId)
      
      // Transform data to match the table structure
      const transformedQuestions = (data.questions || []).map(q => {
        // Handle correctAnswerPercentage - it might be a number, string, or null
        let correctPercent = 0
        if (q.correctAnswerPercentage !== null && q.correctAnswerPercentage !== undefined) {
          correctPercent = typeof q.correctAnswerPercentage === 'number' 
            ? q.correctAnswerPercentage 
            : parseFloat(q.correctAnswerPercentage) || 0
        }
        
        return {
          id: q.questionId,
          question: q.questionText || 'N/A',
          correctPercent: correctPercent,
          difficulty: q.difficulty || 'Unknown',
          timeSpent: q.averageTimeSpentFormatted || 'N/A',
          totalAttempts: q.totalAttempts || 0,
          correctAnswers: q.correctAnswers || 0
        }
      })
      
      setQuestionAnalysis(transformedQuestions)
      setQuestionPage(1) // Reset to first page when data changes
    } catch (err) {
      console.error('Error loading question analysis:', err)
      setQuestionAnalysis([])
    } finally {
      setLoading(false)
    }
  }

  // Handle filter changes
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }))
  }

  // Question Analysis Table Columns
  const questionColumns = [
    { key: 'question', title: 'Question Text' },
    { 
      key: 'correctPercent', 
      title: 'Correct Answer %',
      render: (value) => {
        const pct = typeof value === 'number' ? value : parseFloat(value) || 0
        const colorClass = pct >= 70 
          ? 'text-green-600 dark:text-green-400 font-semibold' 
          : pct >= 50 
          ? 'text-yellow-600 dark:text-yellow-400 font-semibold' 
          : 'text-red-600 dark:text-red-400 font-semibold'
        return <span className={colorClass}>{pct.toFixed(2)}%</span>
      }
    },
    { 
      key: 'difficulty', 
      title: 'Difficulty Level',
      render: (value) => {
        const difficulty = value || 'Unknown'
        const colorClass = difficulty.toLowerCase() === 'easy' 
          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
          : difficulty.toLowerCase() === 'medium'
          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
          : difficulty.toLowerCase() === 'hard'
          ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colorClass}`}>
            {difficulty}
          </span>
        )
      }
    },
    { key: 'timeSpent', title: 'Average Time Spent' }
  ]

  // User Attempts Table Columns
  const userColumns = [
    { 
      key: 'user', 
      title: 'User Name',
      render: (value, row) => (
        <div>
          <div 
            className="font-medium text-slate-900 dark:text-slate-100 cursor-pointer hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            onClick={() => {
              // Navigate to detailed attempt page
              navigate(`/admin/attempt/${row.id}`)
            }}
          >
            {value || 'Unknown'}
          </div>
          <div className="text-sm text-slate-500 dark:text-slate-400">{row.email || 'N/A'}</div>
        </div>
      )
    },
    { key: 'quizTitle', title: 'Quiz' },
    { key: 'totalQuestions', title: 'Total Questions' },
    { key: 'correctAnswers', title: 'Correct Answers' },
    { 
      key: 'percentage', 
      title: 'Percentage',
      render: (value) => {
        const pct = typeof value === 'number' ? value : parseFloat(value) || 0
        const colorClass = pct >= 70 
          ? 'text-green-600 dark:text-green-400 font-semibold' 
          : pct >= 50 
          ? 'text-yellow-600 dark:text-yellow-400 font-semibold' 
          : 'text-red-600 dark:text-red-400 font-semibold'
        return <span className={colorClass}>{pct.toFixed(2)}%</span>
      }
    },
    { key: 'time', title: 'Time Taken' },
    { key: 'date', title: 'Attempt Date' },
    { 
      key: 'status', 
      title: 'Status',
      render: (value, row) => {
        const isAutoSubmitted = row.autoSubmitted || false
        return isAutoSubmitted ? (
          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
            Auto-Submitted
          </span>
        ) : (
          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            Completed
          </span>
        )
      }
    }
  ]

  //search  Filtered question data
  const filteredQuestions = questionAnalysis.filter(q => 
    q.question.toLowerCase().includes(questionSearch.toLowerCase())
  )
  
  // Reset page when search changes
  useEffect(() => {
    setQuestionPage(1)
  }, [questionSearch])

  // Filtered user data
  const filteredUsers = userAttempts.filter(u => {
    const matchesSearch = u.user.toLowerCase().includes(userSearch.toLowerCase()) ||
                         u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
                         (u.quizTitle && u.quizTitle.toLowerCase().includes(userSearch.toLowerCase()))
    
    // Apply score range filter
    let matchesScoreRange = true
    if (filters.scoreRange === 'high') {
      matchesScoreRange = u.percentage >= 80
    } else if (filters.scoreRange === 'medium') {
      matchesScoreRange = u.percentage >= 60 && u.percentage < 80
    } else if (filters.scoreRange === 'low') {
      matchesScoreRange = u.percentage < 60
    }
    
    return matchesSearch && matchesScoreRange
  })

  // Filter options - keeping only Date Range and Score Range
  const filterOptions = [
    {
      name: 'dateRange',
      label: 'Date Range',
      options: [
        { value: 'all', label: 'All Time' },
        { value: 'week', label: 'Last Week' },
        { value: 'month', label: 'Last Month' }
      ]
    },
    {
      name: 'scoreRange',
      label: 'Score Range',
      options: [
        { value: 'all', label: 'All Scores' },
        { value: 'high', label: 'High (80-100%)' },
        { value: 'medium', label: 'Medium (60-79%)' },
        { value: 'low', label: 'Low (0-59%)' }
      ]
    }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size={40} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Quiz Analytics</h1>
        <p className="text-slate-600 dark:text-slate-400">Detailed insights into quiz performance and user attempts</p>
      </div>


      {/* Tabs */}
      <Tabs 
        tabs={['Overview', 'Question Analysis', 'User Attempts']} 
        onChange={(tabIndex) => {
          setActiveTab(tabIndex)
          // Reset pagination when switching tabs
          if (tabIndex === 1) {
            setQuestionPage(1)
          } else if (tabIndex === 2) {
            setUserPage(1)
          }
        }} 
      />


      {/* Overview Tab */}
      {activeTab === 0 && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AnalyticsCard 
              label="Total Attempts" 
              value={summaryData.totalAttempts} 
            />
            <AnalyticsCard 
              label="Average Score" 
              value={`${summaryData.averageScore}%`} 
            />
            <AnalyticsCard 
              label="Highest Score" 
              value={`${summaryData.highestScore}%`} 
            />
            <AnalyticsCard 
              label="Average Time Taken" 
              value={summaryData.averageTime} 
            />
          </div>

          {/* Quiz Analytics Charts */}
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-4">
                Quiz Analytics
              </h2>
            </div>
            
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <DailyWeeklyUserActivityChart />
              <PeakHoursChart />
            </div>
          </div>
        </div>
      )}

      {/* Question Analysis Tab */}
      {activeTab === 1 && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Question Analysis</h2>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <SearchBar 
                placeholder="Search questions..." 
                value={questionSearch}
                onChange={setQuestionSearch}
                className="w-full sm:w-40"
              />
              <button
                onClick={loadQuestionAnalysis}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm"
              >
                Refresh
              </button>
            </div>
          </div>
          
          {loading && questionAnalysis.length === 0 ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner size={40} />
              <p className="ml-4 text-slate-600 dark:text-slate-400">Loading question analysis...</p>
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
              <p className="text-slate-500 dark:text-slate-400">No questions found</p>
              <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">
                {questionSearch ? 'Try adjusting your search' : 'No question data available yet'}
              </p>
            </div>
          ) : (
            <>
              <Table 
                columns={questionColumns}
                data={filteredQuestions.slice((questionPage - 1) * 10, questionPage * 10)}
                emptyMessage="No questions found"
              />
              
              <Pagination 
                page={questionPage}
                totalPages={Math.ceil(filteredQuestions.length / 10)}
                onChange={setQuestionPage}
              />
            </>
          )}
        </div>
      )}

      {/* User Attempts Tab */}
      {activeTab === 2 && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">User Attempts</h2>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                onClick={loadUserAttempts}
                disabled={loading}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {loading ? 'Loading...' : 'Refresh'}
              </button>
              <SearchBar 
                placeholder="Search users, emails, or quizzes..." 
                value={userSearch}
                onChange={setUserSearch}
                className="w-full sm:w-40"
              />
              <FilterBar 
                items={filterOptions}
                onChange={handleFilterChange}
                className="text-sm"
              />
            </div>
          </div>
          
          {loading && userAttempts.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner size={40} />
            </div>
          ) : (
            <>
              <Table 
                columns={userColumns}
                data={filteredUsers.slice((userPage - 1) * 10, userPage * 10)}
                emptyMessage="No user attempts found"
              />
              
              <Pagination 
                page={userPage}
                totalPages={Math.ceil(filteredUsers.length / 10)}
                onChange={setUserPage}
              />
            </>
          )}
        </div>
      )}
    </div>
  )
}