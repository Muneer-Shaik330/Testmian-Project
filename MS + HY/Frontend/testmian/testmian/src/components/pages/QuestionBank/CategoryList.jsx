import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import Card from '../../layout/Card.jsx'
import Table from '../../layout/Table.jsx'
import Button from '../../common/Button.jsx'
import LoadingSpinner from '../../common/LoadingSpinner.jsx'
import ActionsMenu from '../../common/ActionsMenu.jsx'
import { getCategories, deleteCategory, restoreCategory } from '../../../api/categoryService.js'
import { getQuestionCountByCategory } from '../../../api/questionService.js'

export default function CategoryList() {
  const [search, setSearch] = useState('')
  const [categories, setCategories] = useState([])
  const [questionCounts, setQuestionCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  
  // Load categories and question counts from API
  useEffect(() => {
    loadData()
  }, [])
  
  const loadData = async () => {
    try {
      setLoading(true)
      setError('')
      
      // Load categories and question counts in parallel
      const [categoriesData, questionCountsData] = await Promise.all([
        getCategories(),
        getQuestionCountByCategory()
      ])
      
      // Transform categories data
      const transformedCategories = categoriesData.map(category => ({
        id: category.categoryId,
        name: category.categoryName,
        createdBy: category.createdBy,
        updatedBy: category.updatedBy,
        deletedBy: category.deletedBy,
        createdAt: category.createdAt,
        updatedAt: category.updatedAt,
        deletedAt: category.deletedAt,
        status: category.deletedAt ? 'deleted' : 'active'
      }))
      
      // Transform question counts data to a map for easy lookup
      const questionCountMap = {}
      questionCountsData.forEach(item => {
        questionCountMap[item.categoryId] = item.questionCount
      })
      
      setCategories(transformedCategories)
      setQuestionCounts(questionCountMap)
    } catch (err) {
      console.error('Failed to load data:', err)
      setError(err.message || 'Failed to load data')
      toast.error(err.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }
  
  const handleSoftDeleteCategory = async (id) => {
    try {
      await deleteCategory(id)
      toast.success('Category deleted successfully')
      loadData() // Reload the list
    } catch (err) {
      console.error('Failed to delete category:', err)
      toast.error(err.message || 'Failed to delete category')
    }
  }
  
  const handleRestoreCategory = async (id) => {
    try {
      await restoreCategory(id)
      toast.success('Category restored successfully')
      loadData() // Reload the list
    } catch (err) {
      console.error('Failed to restore category:', err)
      toast.error(err.message || 'Failed to restore category')
    }
  }
  
  // Function to get question count for a category
  const getQuestionCount = (categoryId) => {
    return questionCounts[categoryId] || 0
  }
  
  const cols = [
    { key: 'id', title: 'ID' },
    { 
      key: 'name', 
      title: 'Category Name',
      render: (value, row) => (
        <span className={row.status === 'deleted' ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
          {value || '-'}
        </span>
      )
    },
    { 
      key: 'questions', 
      title: 'Questions',
      render: (value, row) => (
        <span className={row.status === 'deleted' ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
          {value || 0}
        </span>
      )
    },
    {
      key: 'createdAt',
      title: 'Created At',
      render: (value, row) => (
        <span className={row.status === 'deleted' ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
          {value ? new Date(value).toLocaleDateString() : '-'}
        </span>
      )
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, row) => {
        const actions = []
        
        // Preview action (always available)
        actions.push({
          label: 'Preview',
          to: `/admin/categories/${row.id}/preview`,
          icon: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          )
        })

        if (row.status === 'active') {
          // Edit action (only for active categories)
          actions.push({
            label: 'Edit',
            to: `/admin/categories/${row.id}/edit`,
            icon: (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            )
          })
          
          // Delete action (only for active categories)
          actions.push({
            label: 'Delete',
            onClick: () => handleSoftDeleteCategory(row.id),
            className: 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20',
            icon: (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            )
          })
        } else {
          // Restore action (only for deleted categories)
          actions.push({
            label: 'Restore',
            onClick: () => handleRestoreCategory(row.id),
            className: 'text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20',
            icon: (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            )
          })
        }

        return <ActionsMenu actions={actions} ariaLabel={`Actions for category ${row.name}`} />
      }
    }
  ]
  
  const filtered = (categories || []).filter((category) => {
    // Safety check for category object and name property
    if (!category || !category.name) {
      return false
    }
    
    // Check if category name matches search
    const nameMatch = category.name.toLowerCase().includes(search.toLowerCase())
    
    // Check if question count matches or exceeds search (if search is a number)
    const questionCountMatch = !isNaN(search) && getQuestionCount(category.id) >= parseInt(search)
    
    return nameMatch || questionCountMatch
  }).map(category => ({
    ...category,
    questions: getQuestionCount(category.id)
  }))
  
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
          <Button onClick={loadData}>Retry</Button>
        </div>
      </div>
    )
  }
  
  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Categories</h2>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white/70 px-3 py-2 shadow-soft dark:border-slate-600 dark:bg-slate-700/70">
            <input
              className="w-full bg-transparent outline-none placeholder:text-slate-400 dark:placeholder:text-slate-400 dark:text-slate-100"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button onClick={() => navigate('/admin/categories/new')}>Add New</Button>
        </div>
      </div>
      
      {/* Category Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {categories.length}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Total Categories</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {categories.filter(c => c.status === 'active').length}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Active</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
              {categories.filter(c => c.status === 'deleted').length}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Deleted</p>
          </div>
        </Card>
      </div>
      
      <Card>
        {filtered.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              {search ? 'No categories found matching your search.' : 'No categories available.'}
            </p>
            <Button onClick={() => navigate('/admin/categories/new')}>Create Your First Category</Button>
          </div>
        ) : (
          <Table columns={cols} data={filtered} />
        )}
      </Card>
    </div>
  )
}