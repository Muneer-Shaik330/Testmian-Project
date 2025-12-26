import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getWeeklyQuizAttempts } from '../../api/analyticsService.js';
import LoadingSpinner from '../common/LoadingSpinner.jsx';

export default function WeeklyParticipationChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const weeklyData = await getWeeklyQuizAttempts();
      
      // Transform data for bar chart
      const chartData = weeklyData.map(item => ({
        week: item.week || 'N/A',
        attempts: item.attemptCount || 0,
        uniqueStudents: item.uniqueStudents || 0
      }));
      
      setData(chartData);
    } catch (err) {
      console.error('Failed to load weekly participation:', err);
      setError(err.message || 'Failed to load weekly participation data');
    } finally {
      setLoading(false);
    }
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-slate-800 p-3 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg">
          <p className="font-semibold text-slate-800 dark:text-slate-100 mb-2">
            {payload[0].payload.week}
          </p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name === 'attempts' ? 'Quiz Attempts' : 'Unique Students'}:{' '}
              <span className="font-medium">{entry.value}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <LoadingSpinner size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-2">Error loading chart</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="text-center text-slate-500 dark:text-slate-400">
          <p>No weekly participation data available</p>
        </div>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis 
          dataKey="week" 
          stroke="#64748b"
          tick={{ fill: '#64748b' }}
          angle={-45}
          textAnchor="end"
          height={80}
        />
        <YAxis 
          stroke="#64748b"
          tick={{ fill: '#64748b' }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend 
          formatter={(value) => (
            <span className="text-slate-700 dark:text-slate-300">
              {value === 'attempts' ? 'Quiz Attempts' : 'Unique Students'}
            </span>
          )}
        />
        <Bar dataKey="attempts" fill="#0088FE" name="attempts" />
        <Bar dataKey="uniqueStudents" fill="#00C49F" name="uniqueStudents" />
      </BarChart>
    </ResponsiveContainer>
  );
}

