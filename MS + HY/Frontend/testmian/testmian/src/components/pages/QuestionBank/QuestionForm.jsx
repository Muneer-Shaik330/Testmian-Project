import React, { useState, useEffect } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import FormContainer from '../../shared/FormContainer.jsx'
import InputField from '../../common/InputField.jsx'
import SelectField from '../../common/SelectField.jsx'
import Button from '../../common/Button.jsx'
import LoadingSpinner from '../../common/LoadingSpinner.jsx'
import Toast from '../../common/Toast.jsx'
import { getQuestionById, getQuestionOptions, createQuestion, updateQuestion } from '../../../api/questionService.js'
import { getCategories } from '../../../api/categoryService.js'
import { getDifficulties } from '../../../api/difficultyService.js'

export default function QuestionForm() {
  const [questionText, setQuestionText] = useState('')
  const [type] = useState('mcq') // Fixed to MCQ only
  const [optionA, setOptionA] = useState('')
  const [optionB, setOptionB] = useState('')
  const [optionC, setOptionC] = useState('')
  const [optionD, setOptionD] = useState('')
  const [category, setCategory] = useState('')
  const [difficulty, setDifficulty] = useState('medium')
  const [correctOption, setCorrectOption] = useState('')
  const [isEditMode, setIsEditMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingQuestion, setLoadingQuestion] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [categories, setCategories] = useState([])
  const [difficulties, setDifficulties] = useState([])
  const navigate = useNavigate()
  const { id } = useParams()
  const location = useLocation() // To get query parameters
  
  // Load categories and difficulties on mount
  useEffect(() => {
    loadCategories()
    loadDifficulties()
  }, [])
  
  // Load question data when in edit mode
  useEffect(() => {
    if (id && id !== 'new') {
      setIsEditMode(true)
      loadQuestion()
    }
  }, [id])
  
  const loadCategories = async () => {
    try {
      const categoriesData = await getCategories()
      const transformedCategories = categoriesData.map(cat => ({
        id: cat.categoryId,
        name: cat.categoryName,
        status: cat.deletedAt ? 'deleted' : 'active'
      }))
      setCategories(transformedCategories)
    } catch (err) {
      console.error('Failed to load categories:', err)
    }
  }

  const loadDifficulties = async () => {
    try {
      const difficultiesData = await getDifficulties()
      // Filter to only show Easy, Medium, Hard
      const filteredDifficulties = difficultiesData.filter(diff => {
        const key = (diff.difficultyKey || diff.key || '').toLowerCase()
        return key === 'easy' || key === 'medium' || key === 'hard'
      })
      setDifficulties(filteredDifficulties)
      
      // Set default difficulty to 'medium' if not already set
      if (!difficulty && filteredDifficulties.length > 0) {
        const mediumDiff = filteredDifficulties.find(d => 
          (d.difficultyKey || d.key || '').toLowerCase() === 'medium'
        )
        if (mediumDiff) {
          setDifficulty(mediumDiff.difficultyKey || mediumDiff.key || 'medium')
        }
      }
    } catch (err) {
      console.error('Failed to load difficulties:', err)
      // Fallback to hardcoded values if API fails
      setDifficulties([
        { difficultyKey: 'easy', displayName: 'Easy' },
        { difficultyKey: 'medium', displayName: 'Medium' },
        { difficultyKey: 'hard', displayName: 'Hard' }
      ])
    }
  }
  
  const loadQuestion = async () => {
    try {
      setLoadingQuestion(true)
      const [questionData, optionsData] = await Promise.all([
        getQuestionById(id),
        getQuestionOptions(id).catch(() => [])
      ])
      
      setQuestionText(questionData.questionText || questionData.text || '')
      setCategory(questionData.category?.categoryName || questionData.categoryName || questionData.category || '')
      
      // Set difficulty - normalize to difficultyKey
      const questionDifficulty = questionData.difficulty?.difficultyKey || 
                                 questionData.difficulty?.displayName || 
                                 questionData.difficultyName || 
                                 questionData.difficulty || 
                                 'medium'
      // Normalize to lowercase for comparison
      const normalizedDifficulty = String(questionDifficulty).toLowerCase()
      // Map display names to keys if needed
      let difficultyKey = normalizedDifficulty
      if (normalizedDifficulty === 'easy' || normalizedDifficulty === 'e') {
        difficultyKey = 'easy'
      } else if (normalizedDifficulty === 'medium' || normalizedDifficulty === 'm') {
        difficultyKey = 'medium'
      } else if (normalizedDifficulty === 'hard' || normalizedDifficulty === 'h') {
        difficultyKey = 'hard'
      }
      setDifficulty(difficultyKey)
      
      // Load options - try multiple sources
      let loadedOptions = []
      
      // First, try options from separate API call
      if (optionsData && Array.isArray(optionsData) && optionsData.length > 0) {
        loadedOptions = optionsData
      } 
      // Second, try options embedded in question data
      else if (questionData.options && Array.isArray(questionData.options) && questionData.options.length > 0) {
        loadedOptions = questionData.options
      }
      
      // Process loaded options
      let foundCorrectOption = null
      if (loadedOptions.length > 0) {
        // Sort options by optionId to maintain order (A, B, C, D)
        const sortedOptions = [...loadedOptions].sort((a, b) => {
          // Try to sort by optionId first (most reliable)
          if (a.optionId != null && b.optionId != null) {
            return Number(a.optionId) - Number(b.optionId)
          }
          // Try to sort by createdAt if optionId not available
          if (a.createdAt && b.createdAt) {
            return new Date(a.createdAt) - new Date(b.createdAt)
          }
          return 0
        })
        
        // Map options to A, B, C, D based on order
        sortedOptions.forEach((opt, index) => {
          const text = opt.optionText || opt.text || opt.optionValue || ''
          const optionKeys = ['A', 'B', 'C', 'D']
          const key = optionKeys[index] || String.fromCharCode(65 + index)
          
          // Set option text based on index
          if (index === 0) setOptionA(text)
          else if (index === 1) setOptionB(text)
          else if (index === 2) setOptionC(text)
          else if (index === 3) setOptionD(text)
          
          // If this option is correct, set correctOption
          if (opt.isCorrect === true || opt.isCorrect === 'true' || opt.isCorrect === 1 || opt.isCorrect === '1') {
            foundCorrectOption = key
          }
        })
      } else {
        // Fallback to individual fields if options not found
        setOptionA(questionData.optionA || '')
        setOptionB(questionData.optionB || '')
        setOptionC(questionData.optionC || '')
        setOptionD(questionData.optionD || '')
      }
      
      // Set correctOption - prioritize from isCorrect flag, then from questionData
      if (foundCorrectOption) {
        setCorrectOption(foundCorrectOption)
      } else {
        // Try to get from questionData and normalize it
        const correctOpt = questionData.correctOption || questionData.correctAnswer || ''
        if (correctOpt) {
          // Normalize: trim whitespace, convert to uppercase, ensure it's A, B, C, or D
          const normalized = String(correctOpt).trim().toUpperCase()
          if (['A', 'B', 'C', 'D'].includes(normalized)) {
            setCorrectOption(normalized)
          } else {
            // If it's not A, B, C, or D, try to map it
            // This handles cases where correctOption might be stored differently
            setCorrectOption('')
          }
        } else {
          setCorrectOption('')
        }
      }
    } catch (err) {
      console.error('Failed to load question:', err)
      showToastMessage(err.message || 'Failed to load question')
    } finally {
      setLoadingQuestion(false)
    }
  }
  
  const showToastMessage = (message) => {
    setToastMessage(message)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }
  
  const handleCategoryChange = (e) => {
    const selectedValue = e.target.value
    if (selectedValue === 'create-new') {
      // Redirect to create new category page
      navigate('/admin/categories/new')
    } else {
      setCategory(selectedValue)
    }
  }
  
  const submit = async (e) => {
    e.preventDefault()
    
    // Trim all string values for validation
    const trimmedQuestionText = questionText?.trim() || ''
    const trimmedCategory = category?.trim() || ''
    const trimmedOptionA = optionA?.trim() || ''
    const trimmedOptionB = optionB?.trim() || ''
    const trimmedOptionC = optionC?.trim() || ''
    const trimmedOptionD = optionD?.trim() || ''
    const trimmedCorrectOption = correctOption?.trim().toUpperCase() || ''
    
    // Validate that all fields are filled
    if (!trimmedQuestionText || !trimmedCategory || !trimmedOptionA || !trimmedOptionB || !trimmedOptionC || !trimmedOptionD) {
      showToastMessage('Please fill in all fields.')
      return
    }
    
    // Validate correct option is selected and is one of A, B, C, D
    if (!trimmedCorrectOption || !['A', 'B', 'C', 'D'].includes(trimmedCorrectOption)) {
      showToastMessage('Please select a valid correct option (A, B, C, or D).')
      return
    }
    
    try {
      setLoading(true)
      const questionData = {
        questionText: trimmedQuestionText,
        categoryName: trimmedCategory,
        difficultyKey: difficulty.toLowerCase(),
        optionA: trimmedOptionA,
        optionB: trimmedOptionB,
        optionC: trimmedOptionC,
        optionD: trimmedOptionD,
        correctOption: trimmedCorrectOption
      }
      
      if (isEditMode) {
        // Update existing question
        await updateQuestion(id, questionData)
        showToastMessage('Question updated successfully!')
        setTimeout(() => {
          const searchParams = new URLSearchParams(location.search)
          const returnTo = searchParams.get('returnTo')
          if (returnTo === 'create-quiz') {
            navigate('/admin/quizzes/new')
          } else {
            navigate('/admin/questions')
          }
        }, 1000)
      } else {
        // Create a new question
        await createQuestion(questionData)
        showToastMessage('Question created successfully!')
        setTimeout(() => {
          const searchParams = new URLSearchParams(location.search)
          const returnTo = searchParams.get('returnTo')
          if (returnTo === 'create-quiz') {
            navigate('/admin/quizzes/new')
          } else {
            navigate('/admin/questions')
          }
        }, 1000)
      }
    } catch (err) {
      console.error('Failed to save question:', err)
      showToastMessage(err.message || `Failed to ${isEditMode ? 'update' : 'create'} question. Please try again.`)
    } finally {
      setLoading(false)
    }
  }
  
  // Handle the back button click
  const handleGoBack = () => {
    const searchParams = new URLSearchParams(location.search)
    const returnTo = searchParams.get('returnTo')
    if (returnTo === 'create-quiz') {
      navigate('/admin/quizzes/new')
    } else {
      navigate('/admin/questions')
    }
  }
  
  // Prepare category options for the dropdown
  const categoryOptions = categories
    .filter(cat => cat.status === 'active') // Only show active categories
    .map(cat => ({ value: cat.name, label: cat.name }))
  
  // Add "Create New Category" option at the end
  categoryOptions.push({ value: 'create-new', label: 'Create New Category' })
  
  if (loadingQuestion) {
    return (
      <FormContainer title={isEditMode ? "Edit Question" : "Add New Question"}>
        <div className="flex items-center justify-center p-8">
          <LoadingSpinner />
        </div>
      </FormContainer>
    )
  }
  
  return (
    <FormContainer title={isEditMode ? "Edit Question" : "Add New Question"}>
      {showToast && (
        <Toast 
          message={toastMessage} 
          onClose={() => setShowToast(false)} 
        />
      )}
      <form onSubmit={submit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <InputField 
          label="Question Text" 
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          required 
        />
        <SelectField 
          label="Category" 
          value={category}
          onChange={handleCategoryChange}
          options={categoryOptions}
          required
        />
        <SelectField 
          label="Difficulty" 
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          options={difficulties.map(diff => ({
            value: diff.difficultyKey || diff.key || diff.displayName?.toLowerCase() || '',
            label: diff.displayName || diff.difficultyKey || diff.key || ''
          }))} 
          required
        />
        <InputField 
          label="Question Type" 
          value="MCQ"
          readOnly
          disabled
        />
        <InputField 
          label="Option A" 
          value={optionA}
          onChange={(e) => setOptionA(e.target.value)}
          required
        />
        <InputField 
          label="Option B" 
          value={optionB}
          onChange={(e) => setOptionB(e.target.value)}
          required
        />
        <InputField 
          label="Option C" 
          value={optionC}
          onChange={(e) => setOptionC(e.target.value)}
          required
        />
        <InputField 
          label="Option D" 
          value={optionD}
          onChange={(e) => setOptionD(e.target.value)}
          required
        />
        <SelectField 
          label="Correct Option" 
          value={correctOption || ''}
          onChange={(e) => {
            const value = e.target.value
            setCorrectOption(value)
          }}
          options={[
            { value: '', label: '-- Select Correct Option --', disabled: true },
            { value: 'A', label: 'Option A' },
            { value: 'B', label: 'Option B' },
            { value: 'C', label: 'Option C' },
            { value: 'D', label: 'Option D' }
          ]} 
          required
        />
        <div className="col-span-full flex gap-2">
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : (isEditMode ? 'Update' : 'Save')}
          </Button>
          <Button variant="outline" onClick={handleGoBack} disabled={loading}>Go Back</Button>
        </div>
      </form>
    </FormContainer>
  )
}