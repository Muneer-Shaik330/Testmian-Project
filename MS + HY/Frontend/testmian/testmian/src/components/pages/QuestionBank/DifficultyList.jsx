import React, { useState, useEffect } from 'react'
import Table from '../../layout/Table.jsx'
import { getDifficulties } from '../../../api/difficultyService.js'
import LoadingSpinner from '../../common/LoadingSpinner.jsx'

export default function DifficultyList() {
  const [difficulties, setDifficulties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Load difficulties from backend API
  useEffect(() => {
    loadDifficulties()
  }, [])
  
  const loadDifficulties = async () => {
    try {
      setLoading(true)
      setError(null)
      const difficultiesData = await getDifficulties()
      
      // Filter to only show Easy, Medium, Hard
      const filteredDifficulties = difficultiesData
        .filter(diff => {
          const key = (diff.difficultyKey || diff.key || '').toLowerCase()
          return key === 'easy' || key === 'medium' || key === 'hard'
        })
        .map(diff => ({
          id: diff.difficultyId || diff.id,
          level: diff.displayName || diff.difficultyKey || diff.key || 'Unknown',
          description: diff.description || ''
        }))
      
      setDifficulties(filteredDifficulties)
    } catch (err) {
      console.error('Failed to load difficulties:', err)
      setError(err.message || 'Failed to load difficulties')
      // Set empty array on error
      setDifficulties([])
    } finally {
      setLoading(false)
    }
  }
  
  const cols = [
    { key: 'level', title: 'Level' },
    { key: 'description', title: 'Description' },
  ]
  
  if (loading) {
    return (
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-800">Difficulties</h2>
        <div className="flex items-center justify-center p-8">
          <LoadingSpinner />
        </div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-800">Difficulties</h2>
        <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg text-red-700 dark:text-red-300">
          <p>Error: {error}</p>
        </div>
      </div>
    )
  }
  
  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-slate-800">Difficulties</h2>
      <Table columns={cols} data={difficulties} />
    </div>
  )
}