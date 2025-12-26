import React, { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getPeakHoursQuizAttempts } from '../../api/analyticsService.js'
import LoadingSpinner from '../common/LoadingSpinner.jsx'
import Card from '../layout/Card.jsx'

export default function PeakHoursChart() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await getPeakHoursQuizAttempts()
      
      // Transform data for chart
      const transformedData = response.map(item => ({
        slot: item.slot,
        count: item.count || 0
      }))
      
      setData(transformedData)
    } catch (err) {
      console.error('Error loading peak hours data:', err)
      setError(err.message || 'Failed to load peak hours data')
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
            {data.slot}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            <span className="font-medium">Quiz Attempts:</span> {data.count}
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
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          Peak Quiz Attempt Hours
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Quiz attempts by time of day
        </p>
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
              dataKey="slot" 
              stroke="#64748b"
              className="dark:stroke-slate-400"
              tick={{ fill: '#64748b', fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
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
              dataKey="count" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ fill: '#10b981', r: 4 }}
              activeDot={{ r: 6 }}
              name="Quiz Attempts"
              animationDuration={500}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </Card>
  )
}

