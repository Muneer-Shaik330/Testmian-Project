import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Button from '../../common/Button.jsx'
import Card from '../../layout/Card.jsx'
import LoadingSpinner from '../../common/LoadingSpinner.jsx'
import { getCategoryById } from '../../../api/categoryService.js'
import { getQuestionCountByCategory } from '../../../api/questionService.js'

export default function CategoryPreview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [category, setCategory] = useState(null)
  const [questionCount, setQuestionCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  useEffect(() => {
    loadCategory()
  }, [id])
  
  const loadCategory = async () => {
    try {
      setLoading(true)
      setError('')
      
      // Load category and question count in parallel
      const [categoryData, questionCountsData] = await Promise.all([
        getCategoryById(id),
        getQuestionCountByCategory()
      ])
      
      // Transform category data
      const transformedCategory = {
        id: categoryData.categoryId,
        name: categoryData.categoryName,
        description: categoryData.description,
        status: categoryData.deletedAt ? 'deleted' : 'active',
        createdAt: categoryData.createdAt,
        updatedAt: categoryData.updatedAt
      }
      
      // Find question count for this category
      const countItem = questionCountsData.find(item => item.categoryId === parseInt(id))
      setQuestionCount(countItem ? countItem.questionCount : 0)
      
      setCategory(transformedCategory)
    } catch (err) {
      console.error('Failed to load category:', err)
      setError(err.message || 'Failed to load category')
    } finally {
      setLoading(false)
    }
  }
  
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-center p-8">
          <LoadingSpinner />
        </div>
      </div>
    )
  }
  
  if (error || !category) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <div className="text-center py-8">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">Category Not Found</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              {error || 'The requested category could not be found.'}
            </p>
            <Button onClick={() => navigate('/admin/categories')}>Back to Categories</Button>
          </div>
        </Card>
      </div>
    )
  }
  
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-4">
        <Button variant="outline" onClick={() => navigate('/admin/categories')}>
          ← Back to Categories
        </Button>
      </div>
      
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Category Preview</h1>
          <Button 
            className="mt-2 sm:mt-0" 
            onClick={() => navigate(`/admin/categories/${category.id}/edit`)}
          >
            Edit Category
          </Button>
        </div>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category Name</h3>
            <p className="text-slate-900 dark:text-slate-100">{category.name}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</h3>
              <p className={`capitalize ${category.status === 'active' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {category.status}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category ID</h3>
              <p className="text-slate-900 dark:text-slate-100">{category.id}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Questions</h3>
              <p className="text-slate-900 dark:text-slate-100">{questionCount}</p>
            </div>
            {category.description && (
              <div className="md:col-span-2">
                <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</h3>
                <p className="text-slate-900 dark:text-slate-100">{category.description}</p>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}