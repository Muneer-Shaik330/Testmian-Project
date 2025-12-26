import React, { useState, useEffect } from 'react'
import Table from '../../layout/Table.jsx'
import { getQuestionTypes } from '../../../api/questionService.js'
import LoadingSpinner from '../../common/LoadingSpinner.jsx'

export default function QuestionTypeList() {
  const [questionTypes, setQuestionTypes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Load question types from backend API
  useEffect(() => {
    loadQuestionTypes()
  }, [])
  
  const loadQuestionTypes = async () => {
    try {
      setLoading(true)
      setError(null)
      const questionTypesData = await getQuestionTypes()
      
      // Filter to only show MCQ (default question type)
      const filteredQuestionTypes = questionTypesData
        .filter(qt => {
          const key = (qt.questionTypeKey || qt.typeKey || qt.key || '').toUpperCase()
          return key === 'MCQ'
        })
        .map(qt => ({
          id: qt.typeId || qt.questionTypeId || qt.id,
          type: qt.displayName || qt.questionTypeKey || qt.typeKey || qt.key || 'MCQ',
          description: qt.description || 'Multiple Choice Question'
        }))
      
      setQuestionTypes(filteredQuestionTypes)
    } catch (err) {
      console.error('Failed to load question types:', err)
      setError(err.message || 'Failed to load question types')
      // Set default MCQ on error
      setQuestionTypes([
        { id: '1', type: 'MCQ', description: 'Multiple Choice Question' }
      ])
    } finally {
      setLoading(false)
    }
  }
  
  const cols = [
    { key: 'type', title: 'Type' },
    { key: 'description', title: 'Description' },
  ]
  
  if (loading) {
    return (
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-800">Question Types</h2>
        <div className="flex items-center justify-center p-8">
          <LoadingSpinner />
        </div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-800">Question Types</h2>
        <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg text-red-700 dark:text-red-300">
          <p>Error: {error}</p>
        </div>
      </div>
    )
  }
  
  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-slate-800">Question Types</h2>
      <Table columns={cols} data={questionTypes} />
    </div>
  )
}