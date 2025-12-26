import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import Card from '../../layout/Card.jsx'
import Table from '../../layout/Table.jsx'
import Button from '../../common/Button.jsx'
import LoadingSpinner from '../../common/LoadingSpinner.jsx'
import ActionsMenu from '../../common/ActionsMenu.jsx'
import ConfirmDialog from '../../common/ConfirmDialog.jsx'
import { getQuizzes, deleteQuiz, restoreQuiz } from '../../../api/quizService.js'

export default function QuizDashboard() {
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null, name: '' })
  const [restoreConfirm, setRestoreConfirm] = useState({ open: false, id: null })
  const [deleting, setDeleting] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const navigate = useNavigate()
  
  // Load quizzes from API
  useEffect(() => {
    loadQuizzes()
  }, [])
  
  const loadQuizzes = async () => {
    try {
      setLoading(true)
      setError('')
      // Include deleted quizzes so we can show them and allow restore
      const data = await getQuizzes(true)
      
      // Transform API data to match expected format
      // Include all quizzes (active, inactive, and deleted)
      const transformedQuizzes = data.map(quiz => ({
        id: quiz.quizId,
        name: quiz.title,
        duration: quiz.durationMinutes,
        // totalQuestions removed - quizzes can have any number of assigned questions
        isActive: quiz.isActive,
        status: quiz.status || (quiz.assignmentCount > 0 ? 'ACTIVE' : 'INACTIVE'), // Use backend status or calculate from assignmentCount
        assignmentCount: quiz.assignmentCount || 0,
        createdBy: quiz.createdBy,
        updatedBy: quiz.updatedBy,
        updatedAt: quiz.updatedAt,
        deleted: quiz.deletedAt != null || (quiz.isActive === false && quiz.deletedAt != null) // Check if quiz is deleted
      }))
      
      setQuizzes(transformedQuizzes)
    } catch (err) {
      console.error('Failed to load quizzes:', err)
      setError(err.message || 'Failed to load quizzes')
      toast.error(err.message || 'Failed to load quizzes')
    } finally {
      setLoading(false)
    }
  }
  
  const handleDeleteClick = (id, name) => {
    setDeleteConfirm({ open: true, id, name })
  }

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.id) return
    
    setDeleting(true)
    try {
      await deleteQuiz(deleteConfirm.id);
      toast.success(`Quiz "${deleteConfirm.name}" deleted successfully`);
      setDeleteConfirm({ open: false, id: null, name: '' });
      loadQuizzes(); // Reload the quiz list
    } catch (error) {
      console.error('Failed to delete quiz:', error);
      toast.error(error.message || 'Failed to delete quiz');
    } finally {
      setDeleting(false)
    }
  }

  const handleDeleteCancel = () => {
    setDeleteConfirm({ open: false, id: null, name: '' })
  }
  
  const handleRestoreClick = (id) => {
    setRestoreConfirm({ open: true, id })
  }

  const handleRestoreConfirm = async () => {
    if (!restoreConfirm.id) return
    
    setRestoring(true)
    try {
      await restoreQuiz(restoreConfirm.id);
      toast.success('Quiz restored successfully');
      setRestoreConfirm({ open: false, id: null });
      loadQuizzes(); // Reload the quiz list
    } catch (error) {
      console.error('Failed to restore quiz:', error);
      toast.error(error.message || 'Failed to restore quiz');
    } finally {
      setRestoring(false)
    }
  }

  const handleRestoreCancel = () => {
    setRestoreConfirm({ open: false, id: null })
  }
  
const cols = [
    { key: 'id', title: 'ID' },
    { 
      key: 'name', 
      title: 'Quiz Name',
      render: (value, row) => (
        <span className={row.deleted ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
          {value}
        </span>
      )
    },
    { 
      key: 'duration', 
      title: 'Duration (min)', 
      render: (value, row) => (
        <span className={row.deleted ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
          {value} min
        </span>
      )
    },
    {
      key: 'status',
      title: 'Status',
      render: (_, row) => {
        if (row.deleted) {
          return (
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400">
              Deleted
            </span>
          )
        }
        const status = row.status || (row.assignmentCount > 0 ? 'ACTIVE' : 'INACTIVE')
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            status === 'ACTIVE' 
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
          }`}>
            {status}
          </span>
        )
      }
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, row) => {
        const actions = []
        
        if (!row.deleted) {
          // Preview action (only for non-deleted quizzes)
          actions.push({
            label: 'Preview',
            to: `/admin/quizzes/${row.id}/preview`,
            icon: (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            )
          })

          // Edit action (only for non-deleted quizzes)
          actions.push({
            label: 'Edit',
            to: `/admin/quizzes/${row.id}/edit`,
            icon: (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            )
          })

          // Assign action (only for non-deleted quizzes)
          actions.push({
            label: 'Assign',
            to: `/admin/assign-quiz?quizId=${row.id}`,
            icon: (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            )
          })
          
          // Delete action (only for non-deleted quizzes)
          actions.push({
            label: 'Delete',
            onClick: () => handleDeleteClick(row.id, row.name),
            className: 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20',
            icon: (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            )
          })
        } else {
          // Restore action (only for deleted quizzes)
          actions.push({
            label: 'Restore',
            onClick: () => handleRestoreClick(row.id),
            className: 'text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20',
            icon: (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            )
          })
        }

        return <ActionsMenu actions={actions} ariaLabel={`Actions for quiz ${row.name}`} />
      }
    }
  ]
  
  const filtered = quizzes.filter((quiz) =>
    quiz.name.toLowerCase().includes(search.toLowerCase())
  )
  
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <LoadingSpinner />
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <Button onClick={loadQuizzes}>Retry</Button>
        </div>
      </div>
    )
  }
  
  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Quizzes</h2>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white/70 px-3 py-2 shadow-soft dark:border-slate-600 dark:bg-slate-700/70">
            <input
              className="w-full bg-transparent outline-none placeholder:text-slate-400 dark:placeholder:text-slate-400 dark:text-slate-100"
              placeholder="Search quizzes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button onClick={() => navigate('/admin/quizzes/new')}>Create Quiz</Button>
        </div>
      </div>
      
      {/* Quiz Starts */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {quizzes.length}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Total Quizzes</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {quizzes.filter(q => q.isActive && !q.deleted).length}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Active</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {quizzes.filter(q => !q.isActive && !q.deleted).length}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Inactive</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
              {quizzes.filter(q => q.deleted).length}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Deleted</p>
          </div>
        </Card>
      </div>
      
      <Card className="overflow-visible">
        {filtered.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              {search ? 'No quizzes found matching your search.' : 'No quizzes available.'}
            </p>
            <Button onClick={() => navigate('/admin/quizzes/new')}>Create Your First Quiz</Button>
          </div>
        ) : (
          <div className="overflow-visible">
            <Table columns={cols} data={filtered} />
          </div>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteConfirm.open}
        type="delete"
        title="Delete Quiz"
        message={`Are you sure you want to delete the quiz "${deleteConfirm.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        loading={deleting}
      />

      {/* Restore Confirmation Dialog */}
      <ConfirmDialog
        open={restoreConfirm.open}
        type="restore"
        title="Restore Quiz"
        message="Are you sure you want to restore this quiz? It will become available for assignment again."
        confirmText="Restore"
        cancelText="Cancel"
        onConfirm={handleRestoreConfirm}
        onCancel={handleRestoreCancel}
        loading={restoring}
      />
    </div>
  )
}

