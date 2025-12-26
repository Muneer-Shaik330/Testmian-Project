import React, { useState, useEffect, useRef } from 'react'
import { useQuestions } from '../../../contexts/QuestionContext.jsx'
import { useCategories } from '../../../contexts/CategoryContext.jsx'
import { useNavigate } from 'react-router-dom'
import Card from '../../layout/Card.jsx'
import Table from '../../layout/Table.jsx'
import Button from '../../common/Button.jsx'
import SelectField from '../../common/SelectField.jsx'
import Pagination from '../../shared/Pagination.jsx'
import { getDifficulties } from '../../../api/difficultyService.js'

export default function QuizQuestionSelector({ 
  selectedQuestions = [], 
  onSelectionChange,
  totalQuestionsNeeded,
  quizId // Add quizId prop to associate questions with a specific quiz
}) {
  const { questions, softDeleteQuestion, restoreQuestion, refreshQuestions } = useQuestions()
  const { categories } = useCategories()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [selectedQuestionIds, setSelectedQuestionIds] = useState(selectedQuestions)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState('')
  const [difficulties, setDifficulties] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10) // Questions per page
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  
  // Ensure questions is always an array
  const safeQuestions = Array.isArray(questions) ? questions : []
  
  // Debug: Log questions when they change
  useEffect(() => {
    const categories = [...new Set(safeQuestions.map(q => getStringValue(q.category || q.categoryName)).filter(Boolean))];
    console.log('QuizQuestionSelector - Questions updated:', {
      questionsCount: safeQuestions.length,
      categoriesFound: categories,
      questions: safeQuestions.slice(0, 3) // Log first 3 for debugging
    });
  }, [safeQuestions.length]);
  
  // Refresh questions on mount if empty
  useEffect(() => {
    if (safeQuestions.length === 0 && refreshQuestions) {
      console.log('QuizQuestionSelector - No questions found, refreshing...');
      setLoading(true);
      refreshQuestions()
        .then(() => {
          setLoading(false);
          setError(null);
        })
        .catch((err) => {
          console.error('QuizQuestionSelector - Failed to refresh questions:', err);
          setLoading(false);
          setError('Failed to load questions. Please try refreshing the page.');
        });
    }
  }, [safeQuestions.length, refreshQuestions]);
  
  // Fetch difficulties on mount - only Easy, Medium, Hard
  useEffect(() => {
    const fetchDifficulties = async () => {
      try {
        const difficultiesData = await getDifficulties()
        // Filter to only show Easy, Medium, Hard
        const filteredDifficulties = (difficultiesData || []).filter(diff => {
          const key = (diff.difficultyKey || diff.key || '').toLowerCase()
          return key === 'easy' || key === 'medium' || key === 'hard'
        })
        setDifficulties(filteredDifficulties)
      } catch (error) {
        console.error('Failed to fetch difficulties:', error)
        setDifficulties([])
      }
    }
    fetchDifficulties()
  }, [])
  
  // Use ref to track previous prop value to avoid unnecessary updates
  const prevSelectedQuestionsRef = useRef(selectedQuestions)
  
  // Update local state when selectedQuestions prop changes
  useEffect(() => {
    // Only update if the prop actually changed (deep comparison)
    const prevIds = (prevSelectedQuestionsRef.current || []).map(id => String(id)).sort().join(',')
    const newIds = (selectedQuestions || []).map(id => String(id)).sort().join(',')
    
    if (prevIds !== newIds) {
      setSelectedQuestionIds(selectedQuestions || [])
      prevSelectedQuestionsRef.current = selectedQuestions
    }
  }, [selectedQuestions])
  
  // Store onSelectionChange in a ref to avoid dependency issues
  const onSelectionChangeRef = useRef(onSelectionChange)
  useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange
  }, [onSelectionChange])
  
  // Notify parent when selection changes (but avoid infinite loops)
  const prevSelectedQuestionIdsRef = useRef(selectedQuestionIds)
  useEffect(() => {
    // Only notify if selection actually changed
    const prevIds = (prevSelectedQuestionIdsRef.current || []).map(id => String(id)).sort().join(',')
    const newIds = selectedQuestionIds.map(id => String(id)).sort().join(',')
    
    if (prevIds !== newIds) {
      prevSelectedQuestionIdsRef.current = selectedQuestionIds
      // Use ref to call callback to avoid dependency issues
      onSelectionChangeRef.current(selectedQuestionIds)
    }
  }, [selectedQuestionIds]) // Removed onSelectionChange from dependencies
  
  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [search, selectedCategory, selectedDifficulty])
  
  // Helper function to safely extract string value
  const getStringValue = (value) => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'object') {
      // If it's an object, try common property names
      return value.name || value.displayName || value.categoryName || value.difficultyName || value.text || '';
    }
    return String(value);
  };
  
  // Helper function to get category ID from question
  const getCategoryId = (q) => {
    if (q.categoryId) return q.categoryId;
    if (q.category && typeof q.category === 'object' && q.category.categoryId) return q.category.categoryId;
    if (q.category && typeof q.category === 'object' && q.category.id) return q.category.id;
    return null;
  };
  
  // Helper function to get difficulty key/ID from question
  const getDifficultyKey = (q) => {
    if (q.difficultyKey) return q.difficultyKey;
    if (q.difficulty && typeof q.difficulty === 'object' && q.difficulty.difficultyKey) return q.difficulty.difficultyKey;
    if (q.difficulty && typeof q.difficulty === 'object' && q.difficulty.key) return q.difficulty.key;
    if (q.difficulty && typeof q.difficulty === 'string') return q.difficulty.toLowerCase();
    if (q.difficultyName) return q.difficultyName.toLowerCase();
    return null;
  };
  
  // Filter active questions and apply search, category, and difficulty filters
  // Add null/undefined checks to prevent errors
  const filteredQuestions = safeQuestions
    .filter(q => {
      if (!q) return false; // Skip null/undefined questions
      
      // Search filter
      const searchLower = (search || '').toLowerCase();
      const text = getStringValue(q.text || q.questionText).toLowerCase();
      const category = getStringValue(q.category || q.categoryName).toLowerCase();
      const difficulty = getStringValue(q.difficulty || q.difficultyName).toLowerCase();
      
      const matchesSearch = !searchLower || 
        text.includes(searchLower) || 
        category.includes(searchLower) || 
        difficulty.includes(searchLower);
      
      // Category filter
      const matchesCategory = !selectedCategory || 
        getCategoryId(q)?.toString() === selectedCategory ||
        getStringValue(q.category || q.categoryName).toLowerCase() === selectedCategory.toLowerCase();
      
      // Difficulty filter
      const matchesDifficulty = !selectedDifficulty ||
        getDifficultyKey(q)?.toLowerCase() === selectedDifficulty.toLowerCase() ||
        difficulty === selectedDifficulty.toLowerCase();
      
      return matchesSearch && matchesCategory && matchesDifficulty;
    })
  
  // Pagination calculations
  const totalPages = Math.ceil(filteredQuestions.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedQuestions = filteredQuestions.slice(startIndex, endIndex)
  
  const handleQuestionToggle = (questionId) => {
    setSelectedQuestionIds(prev => {
      // Normalize IDs for comparison (convert to string for consistent comparison)
      const normalizedId = String(questionId)
      const normalizedPrev = prev.map(id => String(id))
      
      if (normalizedPrev.includes(normalizedId)) {
        return prev.filter(id => String(id) !== normalizedId)
      } else {
        // Check if we've reached the limit
        // No limit - allow selecting any number of questions
        return [...prev, questionId]
      }
    })
  }
  
  const handleSelectAll = () => {
    // Select all questions from current filtered and paginated view
    // No limit - allow selecting any number of questions
    const limitedQuestions = paginatedQuestions.map(q => q.id || q.questionId)
    
    // Merge with existing selections (don't duplicate)
    setSelectedQuestionIds(prev => {
      const newIds = limitedQuestions.filter(id => !prev.includes(id))
      return [...prev, ...newIds]
    })
  }
  
  const handleClearAll = () => {
    setSelectedQuestionIds([])
  }
  
  const questionColumns = [
    {
      key: 'select',
      title: (
        <input
          type="checkbox"
          checked={paginatedQuestions.length > 0 && paginatedQuestions.every(q => {
            const questionId = String(q.id || q.questionId)
            const normalizedSelected = selectedQuestionIds.map(id => String(id))
            return normalizedSelected.includes(questionId)
          })}
          onChange={(e) => {
            if (e.target.checked) {
              handleSelectAll()
            } else {
              // Deselect only current page questions
              const pageQuestionIds = paginatedQuestions.map(q => q.id || q.questionId)
              setSelectedQuestionIds(prev => prev.filter(id => !pageQuestionIds.includes(id)))
            }
          }}
          className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
        />
      ),
      render: (_, row) => {
        const questionId = row.id || row.questionId;
        // Normalize IDs for comparison
        const normalizedId = String(questionId)
        const normalizedSelected = selectedQuestionIds.map(id => String(id))
        const isChecked = normalizedSelected.includes(normalizedId)
        
        return (
        <input
          type="checkbox"
            checked={isChecked}
            onChange={() => handleQuestionToggle(questionId)}
            disabled={false} // No limit - allow selecting any number
          className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
        />
        );
      }
    },
    { 
      key: 'text', 
      title: 'Question',
      render: (text, row) => {
        if (text) return text;
        if (row.questionText) return row.questionText;
        return 'N/A';
      }
    },
    { 
      key: 'category', 
      title: 'Category',
      render: (category, row) => {
        // Handle category as string or object
        if (typeof category === 'string') return category;
        if (typeof category === 'object' && category) {
          return category.categoryName || category.name || category.displayName || 'N/A';
        }
        if (row.categoryName) return row.categoryName;
        if (typeof row.category === 'string') return row.category;
        if (typeof row.category === 'object' && row.category) {
          return row.category.categoryName || row.category.name || row.category.displayName || 'N/A';
        }
        return 'N/A';
      }
    },
    { 
      key: 'difficulty', 
      title: 'Difficulty',
      render: (difficulty, row) => {
        // Handle difficulty as string or object
        if (typeof difficulty === 'string') return difficulty;
        if (typeof difficulty === 'object' && difficulty) {
          return difficulty.difficultyName || difficulty.name || difficulty.displayName || 'N/A';
        }
        if (row.difficultyName) return row.difficultyName;
        if (typeof row.difficulty === 'string') return row.difficulty;
        if (typeof row.difficulty === 'object' && row.difficulty) {
          return row.difficulty.difficultyName || row.difficulty.name || row.difficulty.displayName || 'N/A';
        }
        return 'N/A';
      }
    },
    { 
      key: 'type', 
      title: 'Type',
      render: (type, row) => {
        if (typeof type === 'string') return type;
        if (typeof type === 'object' && type) {
          return type.typeName || type.name || type.displayName || 'N/A';
        }
        if (row.typeName) return row.typeName;
        if (typeof row.type === 'string') return row.type;
        if (typeof row.type === 'object' && row.type) {
          return row.type.typeName || row.type.name || row.type.displayName || 'N/A';
        }
        return 'N/A';
      }
    },
    {
      key: 'actions',
      title: (
        <div className="flex items-center justify-between">
          <span>Actions</span>
          <button 
            onClick={() => navigate('/admin/questions/new?returnTo=create-quiz')}
            className="ml-2 px-2 py-1 text-xs font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            + Add New
          </button>
        </div>
      ),
      render: (_, row) => {
        const questionId = row.id || row.questionId;
        const isActive = row.status === 'active' || row.isActive;
        return (
        <div className="flex flex-wrap gap-2">
          <button 
            className="text-blue-600 hover:underline dark:text-blue-400"
              onClick={() => navigate(`/admin/questions/${questionId}/preview`)}
          >
            Preview
          </button>
            {isActive ? (
            <>
              <button 
                className="text-primary-700 hover:underline dark:text-primary-300"
                  onClick={() => navigate(`/admin/questions/${questionId}/edit`)}
              >
                Edit
              </button>
              <button 
                className="text-red-600 hover:underline dark:text-red-400"
                  onClick={() => softDeleteQuestion(questionId)}
              >
                Delete
              </button>
            </>
          ) : (
            <button 
              className="text-green-600 hover:underline dark:text-green-400"
                onClick={() => restoreQuestion(questionId)}
            >
              Restore
            </button>
          )}
        </div>
        );
      }
    }
  ]
  
  // Prepare category options for filter
  const categoryOptions = [
    { value: '', label: 'All Categories' },
    ...(categories || []).map(cat => ({
      value: cat.categoryId?.toString() || cat.id?.toString() || cat.categoryName || '',
      label: cat.categoryName || cat.name || 'Unknown'
    }))
  ]
  
  // Prepare difficulty options for filter
  const difficultyOptions = [
    { value: '', label: 'All Difficulties' },
    ...(difficulties || []).map(diff => ({
      value: diff.difficultyKey || diff.key || diff.displayName?.toLowerCase() || diff.difficultyName?.toLowerCase() || '',
      label: diff.displayName || diff.difficultyName || diff.name || 'Unknown'
    }))
  ]
  
  return (
    <Card>
      {/* Header Section */}
      <div className="mb-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-1">Question Bank</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Select questions to add to your quiz</p>
          </div>
            <div className="flex items-center gap-2 flex-wrap">
          <Button 
            variant="outline" 
            onClick={handleSelectAll}
                disabled={false} // No limit - allow selecting any number
                className="text-sm px-4 py-2"
          >
                Select All (Page)
          </Button>
          <Button 
            variant="outline" 
            onClick={handleClearAll}
                className="text-sm px-4 py-2"
          >
            Clear All
          </Button>
        </div>
      </div>
      
          {/* Filters Section - Compact Design */}
          <div className="bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-800/80 rounded-lg p-3 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {/* Search Input */}
              <div className="lg:col-span-1">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Search Questions
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none">
                    <svg 
                      className="w-4 h-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    className="w-full pl-8 pr-8 py-2 text-sm rounded-md border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:bg-slate-700/50 dark:border-slate-600 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:bg-slate-700 dark:focus:border-primary-400 transition-all duration-200"
                    placeholder="Search questions..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {search && (
                    <button
                      onClick={() => setSearch('')}
                      className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
              
              {/* Category Filter */}
              <div className="lg:col-span-1">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Filter by Category
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none">
                    <svg 
                      className="w-4 h-4 text-slate-400" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                  </div>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full pl-8 pr-8 py-2 text-sm rounded-md border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:bg-slate-700/50 dark:border-slate-600 dark:text-slate-100 dark:focus:bg-slate-700 dark:focus:border-primary-400 transition-all duration-200 appearance-none cursor-pointer"
                  >
                    {categoryOptions.map((opt, index) => (
                      <option 
                        key={opt.value !== undefined && opt.value !== null ? opt.value : `option-${index}`} 
                        value={opt.value !== undefined && opt.value !== null ? opt.value : ''}
                        className="bg-white dark:bg-slate-700"
                      >
                        {opt.label || 'Select an option'}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-2.5 pointer-events-none">
                    <svg 
                      className="w-4 h-4 text-slate-400" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
              
              {/* Difficulty Filter */}
              <div className="lg:col-span-1">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Filter by Difficulty
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none">
                    <svg 
                      className="w-4 h-4 text-slate-400" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <select
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className="w-full pl-8 pr-8 py-2 text-sm rounded-md border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:bg-slate-700/50 dark:border-slate-600 dark:text-slate-100 dark:focus:bg-slate-700 dark:focus:border-primary-400 transition-all duration-200 appearance-none cursor-pointer"
                  >
                    {difficultyOptions.map((opt, index) => (
                      <option 
                        key={opt.value !== undefined && opt.value !== null ? opt.value : `option-${index}`} 
                        value={opt.value !== undefined && opt.value !== null ? opt.value : ''}
                        className="bg-white dark:bg-slate-700"
                      >
                        {opt.label || 'Select an option'}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-2.5 pointer-events-none">
                    <svg 
                      className="w-4 h-4 text-slate-400" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Active Filters Display */}
            {(search || selectedCategory || selectedDifficulty) && (
              <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Active:</span>
                  {search && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <span>"{search}"</span>
                      <button 
                        onClick={() => setSearch('')}
                        className="ml-0.5 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded p-0.5 transition-colors"
                        aria-label="Clear search"
                      >
                        <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  )}
                  {selectedCategory && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-green-50 text-green-700 border border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                      <span>{categoryOptions.find(c => c.value === selectedCategory)?.label}</span>
                      <button 
                        onClick={() => setSelectedCategory('')}
                        className="ml-0.5 hover:bg-green-100 dark:hover:bg-green-900/40 rounded p-0.5 transition-colors"
                        aria-label="Clear category filter"
                      >
                        <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  )}
                  {selectedDifficulty && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      <span>{difficultyOptions.find(d => d.value === selectedDifficulty)?.label}</span>
                      <button 
                        onClick={() => setSelectedDifficulty('')}
                        className="ml-0.5 hover:bg-purple-100 dark:hover:bg-purple-900/40 rounded p-0.5 transition-colors"
                        aria-label="Clear difficulty filter"
                      >
                        <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Stats Bar */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Showing:</span>
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {startIndex + 1}-{Math.min(endIndex, filteredQuestions.length)} of {filteredQuestions.length}
            </span>
            {filteredQuestions.length !== safeQuestions.length && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                (filtered from {safeQuestions.length} total)
              </span>
            )}
          </div>
          <div className="h-4 w-px bg-slate-300 dark:bg-slate-600"></div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Selected:</span>
            <span className={`text-sm font-semibold ${
              totalQuestionsNeeded && selectedQuestionIds.length > totalQuestionsNeeded
                ? 'text-red-600 dark:text-red-400'
                : 'text-primary-600 dark:text-primary-400'
            }`}>
              {selectedQuestionIds.length} questions selected (10 will be randomly chosen during quiz attempt)
            </span>
            {/* Removed limit check - allow any number */}
          </div>
        </div>
        {totalPages > 1 && (
          <div className="text-sm text-slate-600 dark:text-slate-400">
            Page {currentPage} of {totalPages}
          </div>
        )}
      </div>
      
      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            <button
              onClick={() => {
                setError(null);
                if (refreshQuestions) {
                  setLoading(true);
                  refreshQuestions()
                    .then(() => setLoading(false))
                    .catch((err) => {
                      console.error('Failed to refresh questions:', err);
                      setLoading(false);
                      setError('Failed to load questions. Please try refreshing the page.');
                    });
                }
              }}
              className="ml-auto px-3 py-1 text-xs font-medium text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-900/40 rounded hover:bg-red-200 dark:hover:bg-red-900/60"
            >
              Retry
            </button>
          </div>
        </div>
      )}
      
      {/* Loading State */}
      {loading && (
        <div className="mb-4 p-8 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Loading questions...</p>
        </div>
      )}
      
      {/* Empty State */}
      {!loading && !error && safeQuestions.length === 0 && (
        <div className="mb-4 p-8 text-center bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
          <svg className="mx-auto h-12 w-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-slate-900 dark:text-slate-100">No questions found</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Get started by creating a new question or importing questions from Excel.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => navigate('/admin/questions/new?returnTo=create-quiz')}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Create Question
            </button>
            <button
              onClick={() => navigate('/admin/questions?tab=import')}
              className="inline-flex items-center px-4 py-2 border border-slate-300 shadow-sm text-sm font-medium rounded-md text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600"
            >
              Import from Excel
            </button>
          </div>
        </div>
      )}
      
      {/* Table */}
      {!loading && !error && safeQuestions.length > 0 && (
        <div className="mb-4">
          <Table columns={questionColumns} data={paginatedQuestions} />
        </div>
      )}
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4">
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onChange={setCurrentPage}
          />
        </div>
      )}
    </Card>
  )
}