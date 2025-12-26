import React, { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getDailyQuizAttempts, getWeeklyQuizAttempts } from '../../api/analyticsService.js'
import LoadingSpinner from '../common/LoadingSpinner.jsx'
import Card from '../layout/Card.jsx'

export default function DailyWeeklyUserActivityChart() {
  const [viewMode, setViewMode] = useState('daily') // 'daily' or 'weekly'
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadData()
  }, [viewMode])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = viewMode === 'daily' 
        ? await getDailyQuizAttempts()
        : await getWeeklyQuizAttempts()
      
      // Transform data for chart
      const transformedData = response.map(item => {
        if (viewMode === 'daily') {
          // Format date to show day name
          const date = new Date(item.date)
          const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })
          return {
            label: dayName,
            date: item.date,
            uniqueStudents: item.uniqueStudents || 0,
            attemptCount: item.attemptCount || 0
          }
        } else {
          // For weekly, use week label
          return {
            label: item.week,
            week: item.week,
            uniqueStudents: item.uniqueStudents || 0,
            attemptCount: item.attemptCount || 0
          }
        }
      })
      
      setData(transformedData)
    } catch (err) {
      console.error('Error loading activity data:', err)
      setError(err.message || 'Failed to load activity data')
      setData([])
    } finally {
      setLoading(false)
    }
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700">
          <p className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
            {viewMode === 'daily' ? data.date : `Week ${data.week}`}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            <span className="font-medium">Unique Students:</span> {data.uniqueStudents}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            <span className="font-medium">Quiz Attempts:</span> {data.attemptCount}
          </p>
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <Card className="bg-white/70 dark:bg-slate-700/70">
        <div className="h-64 flex items-center justify-center">
          <LoadingSpinner size={40} />
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="bg-white/70 dark:bg-slate-700/70">
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 dark:text-red-400 mb-2">Error loading chart data</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{error}</p>
            <button
              onClick={loadData}
              className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm"
            >
              Retry
            </button>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="bg-white/70 dark:bg-slate-700/70">
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          Daily / Weekly User Activity
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('daily')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'daily'
                ? 'bg-primary-600 text-white'
                : 'bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-500'
            }`}
          >
            Daily
          </button>
          <button
            onClick={() => setViewMode('weekly')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'weekly'
                ? 'bg-primary-600 text-white'
                : 'bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-500'
            }`}
          >
            Weekly
          </button>
        </div>
      </div>
      
      {data.length === 0 ? (
        <div className="h-64 flex items-center justify-center">
          <p className="text-slate-500 dark:text-slate-400">No data available</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-600" />
            <XAxis 
              dataKey="label" 
              stroke="#64748b"
              className="dark:stroke-slate-400"
              tick={{ fill: '#64748b' }}
            />
            <YAxis 
              stroke="#64748b"
              className="dark:stroke-slate-400"
              tick={{ fill: '#64748b' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="uniqueStudents" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={{ fill: '#3b82f6', r: 4 }}
              activeDot={{ r: 6 }}
              name="Unique Students"
              animationDuration={500}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </Card>
  )
}

