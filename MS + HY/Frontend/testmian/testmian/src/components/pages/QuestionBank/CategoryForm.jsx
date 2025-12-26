import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import FormContainer from '../../shared/FormContainer.jsx'
import InputField from '../../common/InputField.jsx'
import Button from '../../common/Button.jsx'
import LoadingSpinner from '../../common/LoadingSpinner.jsx'
import Toast from '../../common/Toast.jsx'
import { getCategoryById, createCategory, updateCategory } from '../../../api/categoryService.js'

export default function CategoryForm() {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isEditMode, setIsEditMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingCategory, setLoadingCategory] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const navigate = useNavigate()
  const { id } = useParams()
  
  // Load category data when in edit mode
  useEffect(() => {
    if (id && id !== 'new') {
      setIsEditMode(true)
      loadCategory()
    }
  }, [id])
  
  const loadCategory = async () => {
    try {
      setLoadingCategory(true)
      const categoryData = await getCategoryById(id)
      setName(categoryData.categoryName || '')
      setDescription(categoryData.description || '')
    } catch (err) {
      console.error('Failed to load category:', err)
      showToastMessage(err.message || 'Failed to load category')
    } finally {
      setLoadingCategory(false)
    }
  }
  
  const showToastMessage = (message) => {
    setToastMessage(message)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }
  
  const submit = async (e) => {
    e.preventDefault()
    
    // Validate that name is filled
    if (!name.trim()) {
      showToastMessage('Please enter a category name.')
      return
    }
    
    try {
      setLoading(true)
      const categoryData = {
        categoryName: name.trim(),
        description: description.trim() || null
      }
      
      if (isEditMode) {
        // Update existing category
        await updateCategory(id, categoryData)
        showToastMessage('Category updated successfully!')
        setTimeout(() => navigate('/admin/categories'), 1000)
      } else {
        // Create a new category
        await createCategory(categoryData)
        showToastMessage('Category created successfully!')
        setTimeout(() => navigate('/admin/categories'), 1000)
      }
    } catch (err) {
      console.error('Failed to save category:', err)
      showToastMessage(err.message || `Failed to ${isEditMode ? 'update' : 'create'} category. Please try again.`)
    } finally {
      setLoading(false)
    }
  }
  
  if (loadingCategory) {
    return (
      <FormContainer title={isEditMode ? "Edit Category" : "Add New Category"}>
        <div className="flex items-center justify-center p-8">
          <LoadingSpinner />
        </div>
      </FormContainer>
    )
  }
  
  return (
    <FormContainer title={isEditMode ? "Edit Category" : "Add New Category"}>
      {showToast && (
        <Toast 
          message={toastMessage} 
          onClose={() => setShowToast(false)} 
        />
      )}
      <form onSubmit={submit} className="grid grid-cols-1 gap-4">
        <InputField 
          label="Category Name" 
          value={name}
          onChange={(e) => setName(e.target.value)}
          required 
        />
        <InputField 
          label="Description (Optional)" 
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : (isEditMode ? 'Update' : 'Save')}
          </Button>
          <Button variant="outline" onClick={() => navigate('/admin/categories')} disabled={loading}>
            Go Back
          </Button>
        </div>
      </form>
    </FormContainer>
  )
}