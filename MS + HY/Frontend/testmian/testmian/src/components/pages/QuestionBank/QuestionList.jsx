import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { Link, useNavigate } from 'react-router-dom'
import Table from '../../layout/Table.jsx'
import Pagination from '../../shared/Pagination.jsx'
import Button from '../../common/Button.jsx'
import LoadingSpinner from '../../common/LoadingSpinner.jsx'
import Card from '../../layout/Card.jsx'
import ActionsMenu from '../../common/ActionsMenu.jsx'
import { getQuestions, deleteQuestion, restoreQuestion } from '../../../api/questionService.js'
import ExcelImport from './ExcelImport.jsx'

export default function QuestionList() {
  // Import from Excel functionality only - export removed
  const [search, setSearch] = useState('')
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const navigate = useNavigate()
  
  // Load paginated questions from API with server-side search
  const loadQuestions = async (pageNum = page, searchTerm = search) => {
    try {
      setLoading(true)
      // Pass search term to API for server-side filtering (much faster than client-side)
      const response = await getQuestions(true, pageNum, limit, searchTerm || null)
      
      // Check if response is paginated (has data, total, page, limit) or plain array
      let questionsData, totalCount, totalPagesCount
      if (response && typeof response === 'object' && 'data' in response) {
        // Paginated response  
        questionsData = response.data || []
        totalCount = response.total || 0
        totalPagesCount = response.totalPages || 1
      } else if (Array.isArray(response)) {
        // Non-paginated response (backward compatibility)
        questionsData = response
        totalCount = response.length
        totalPagesCount = 1
      } else {
        questionsData = []
        totalCount = 0
        totalPagesCount = 1
      }
      
      // Transform API data to match expected format
      const transformedQuestions = questionsData.map(question => {
        let questionType = '-'
        if (question.questionTypeDisplayName) {
          questionType = question.questionTypeDisplayName
        } else if (question.questionType?.typeName) {
          questionType = question.questionType.typeName
        } else if (question.questionType?.displayName) {
          questionType = question.questionType.displayName
        } else if (question.questionType?.typeKey) {
          questionType = question.questionType.typeKey
        } else if (question.type?.typeName) {
          questionType = question.type.typeName
        } else if (question.typeName) {
          questionType = question.typeName
        } else if (question.type) {
          questionType = typeof question.type === 'string' ? question.type : String(question.type)
        } else if (question.questionTypeKey) {
          questionType = question.questionTypeKey
        }
        
        // Determine if question is deleted - check deletedAt field
        const hasDeletedAt = question.deletedAt != null && question.deletedAt !== undefined && question.deletedAt !== ''
        // A question is considered deleted only if deletedAt is set
        const isDeleted = hasDeletedAt
        
        return {
          id: question.questionId || question.id,
          text: question.questionText || question.text,
          type: questionType,
          category: question.category?.categoryName || question.categoryName || question.category,
          difficulty: question.difficulty?.displayName || question.difficulty?.difficultyKey || 
                     question.difficultyName || question.difficulty || question.difficultyLevel,
          categoryId: question.category?.categoryId || question.categoryId,
          difficultyId: question.difficulty?.difficultyId || question.difficultyId,
          typeId: question.questionType?.typeId || question.questionTypeId || question.typeId,
          status: isDeleted ? 'deleted' : 'active',
          createdAt: question.createdAt,
          updatedAt: question.updatedAt,
          deletedAt: question.deletedAt,
          isActive: question.isActive
        }
      })
      
      // Server-side search is already applied, no need for client-side filtering
      // This significantly improves performance for large datasets
      setQuestions(transformedQuestions)
      setTotal(totalCount)
      setTotalPages(totalPagesCount)
    } catch (error) {
      console.error('Failed to load questions:', error)
      toast.error(error.message || 'Failed to load questions')
      setQuestions([])
      setTotal(0)
      setTotalPages(1)
    } finally {
      setLoading(false)
    }
  }
  
  // Load questions on mount
  useEffect(() => {
    loadQuestions(page, search)
  }, []) // Only on mount
  
  // Debounce search and reload when search changes
  // Always reset to page 1 when search changes to ensure we search the ENTIRE question bank
  useEffect(() => {
    const timer = setTimeout(() => {
      // Always reset to page 1 when search term changes
      // This ensures we search the entire database, not just the current page
      setPage(1)
      // Load questions with search - backend will search ALL questions, then paginate
      loadQuestions(1, search)
    }, 300) // 300ms debounce
    
    return () => clearTimeout(timer)
  }, [search])
  
  // Reload when page changes (with current search term to maintain search across pages)
  // The backend searches ALL questions first, then applies pagination
  useEffect(() => {
    // Skip if this is the initial mount (handled by first useEffect)
    // Only reload when page actually changes
    if (page > 0) {
      loadQuestions(page, search)
    }
  }, [page])
  
  const handleImportComplete = async () => {
    // Reload current page after import
    await loadQuestions(page, search)
  }
  
  const handlePageChange = (newPage) => {
    setPage(newPage)
  }
  
  const handleDelete = async (id) => {
    try {
      await deleteQuestion(id)
      toast.success('Question deleted successfully')
      await loadQuestions(page, search)
    } catch (err) {
      console.error('Failed to delete question:', err)
      toast.error(err.message || 'Failed to delete question')
    }
  }
  
  const handleRestore = async (id) => {
    try {
      await restoreQuestion(id)
      toast.success('Question restored successfully')
      await loadQuestions(page, search)
    } catch (err) {
      console.error('Failed to restore question:', err)
      toast.error(err.message || 'Failed to restore question')
    }
  }
  
  const cols = [
    { key: 'id', title: 'ID' },
    { 
      key: 'text', 
      title: 'Question', 
      render: (value, row) => (
        <span className={row.status === 'deleted' ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
          {value || '-'}
        </span>
      )
    },
    { 
      key: 'type', 
      title: 'Type', 
      render: (value, row) => (
        <span className={row.status === 'deleted' ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
          {value || '-'}
        </span>
      )
    },
    { 
      key: 'category', 
      title: 'Category', 
      render: (value, row) => (
        <span className={row.status === 'deleted' ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
          {value || '-'}
        </span>
      )
    },
    { 
      key: 'difficulty', 
      title: 'Difficulty', 
      render: (value, row) => (
        <span className={row.status === 'deleted' ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
          {value || '-'}
        </span>
      )
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, row) => {
        // Ensure row has required properties
        if (!row || !row.id) {
          return null
        }
        
        const actions = []
        const questionId = row.id
        const isActive = row.status === 'active'
        
        // Preview action (always available for all questions)
        actions.push({
          label: 'Preview',
          to: `/admin/questions/${questionId}/preview`,
          icon: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          )
        })

        if (isActive) {
          // Edit action (only for active questions)
          actions.push({
            label: 'Edit',
            to: `/admin/questions/${questionId}/edit`,
            icon: (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            )
          })
          
          // Delete action (only for active questions)
          actions.push({
            label: 'Delete',
            onClick: () => handleDelete(questionId),
            className: 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20',
            icon: (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            )
          })
        } else {
          // Restore action (only for deleted questions)
          actions.push({
            label: 'Restore',
            onClick: () => handleRestore(questionId),
            className: 'text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20',
            icon: (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            )
          })
        }

        return <ActionsMenu actions={actions} ariaLabel={`Actions for question ${questionId}`} />
      }
    }
  ]
  
  // Questions are already filtered by search in loadQuestions
  const filtered = questions || []
  
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <LoadingSpinner />
      </div>
    )
  }
  
  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Questions</h2>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white/70 px-3 py-2 shadow-soft dark:border-slate-600 dark:bg-slate-700/70">
            <input
              className="w-full bg-transparent outline-none placeholder:text-slate-400 dark:placeholder:text-slate-400 dark:text-slate-100"
              placeholder="Search questions, category, difficulty..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button onClick={() => navigate('/admin/questions/new')}>Add New</Button>
        </div>
      </div>
      
      {/* Question Status*/}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {total}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Total Questions</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {questions?.filter(q => q.status === 'active').length || 0}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Active (This Page)</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
              {questions?.filter(q => q.status === 'deleted').length || 0}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Deleted (This Page)</p>
          </div>
        </Card>
      </div>
      
      <Card>
        <ExcelImport onImportComplete={handleImportComplete} />
        
        {filtered.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              {search ? 'No questions found matching your search.' : 'No questions available.'}
            </p>
            <Button onClick={() => navigate('/admin/questions/new')}>Create Your First Question</Button>
          </div>
        ) : (
          <>
            <div className="mb-4 text-sm text-slate-600 dark:text-slate-400">
              Showing {filtered.length} of {total} total questions (Page {page} of {totalPages})
            </div>
            <Table columns={cols} data={filtered} />
            {totalPages > 1 && (
              <Pagination 
                page={page} 
                totalPages={totalPages} 
                onChange={handlePageChange}
              />
            )}
          </>
        )}
      </Card>
    </div>
  )
}