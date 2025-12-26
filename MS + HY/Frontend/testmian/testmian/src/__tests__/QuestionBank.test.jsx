import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'

// Import all QuestionBank components
import CategoryList from '../components/pages/QuestionBank/CategoryList.jsx'
import CategoryForm from '../components/pages/QuestionBank/CategoryForm.jsx'
import DifficultyList from '../components/pages/QuestionBank/DifficultyList.jsx'
import QuestionTypeList from '../components/pages/QuestionBank/QuestionTypeList.jsx'
import QuestionList from '../components/pages/QuestionBank/QuestionList.jsx'
import QuestionForm from '../components/pages/QuestionBank/QuestionForm.jsx'

// Mock localStorage
const mockQuestions = [
  { id: '1', text: 'Question 1', type: 'MCQ', category: 'Category 1', status: 'active' },
  { id: '2', text: 'Question 2', type: 'MCQ', category: 'Category 2', status: 'active' },
  { id: '3', text: 'Question 3', type: 'MCQ', category: 'Category 1', status: 'deleted' }
]

const mockCategories = [
  { id: '1', name: 'Category 1', questions: 2 },
  { id: '2', name: 'Category 2', questions: 1 }
]

beforeEach(() => {
  // Mock localStorage
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: jest.fn((key) => {
        if (key === 'questions') {
          return JSON.stringify(mockQuestions)
        }
        if (key === 'categories') {
          return JSON.stringify(mockCategories)
        }
        return null
      }),
      setItem: jest.fn(),
      removeItem: jest.fn()
    },
    writable: true
  })
})

describe('QuestionBank Components', () => {
  describe('CategoryList', () => {
    const setup = () =>
      render(
        <BrowserRouter>
          <CategoryList />
        </BrowserRouter>
      )

    test('renders page title and search functionality', () => {
      setup()
      
      expect(screen.getByText('Categories')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument()
    })

    test('renders table with category data', () => {
      setup()
      
      // Check table headers
      expect(screen.getByText('Name')).toBeInTheDocument()
      expect(screen.getByText('Questions')).toBeInTheDocument()
      
      // Check some category data
      expect(screen.getByText('Category 1')).toBeInTheDocument()
      expect(screen.getByText('Category 2')).toBeInTheDocument()
    })

    test('renders add new category button', () => {
      setup()
      
      const addButton = screen.getByText('Add')
      expect(addButton).toBeInTheDocument()
      expect(addButton).toHaveAttribute('href', '/admin/categories/new')
    })
  })

  describe('CategoryForm', () => {
    const setup = () =>
      render(
        <BrowserRouter>
          <CategoryForm />
        </BrowserRouter>
      )

    test('renders form elements correctly', () => {
      setup()
      
      expect(screen.getByText('Category')).toBeInTheDocument()
      expect(screen.getByLabelText('Name')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
    })

    test('allows entering category name', () => {
      setup()
      
      const nameInput = screen.getByLabelText('Name')
      fireEvent.change(nameInput, { target: { value: 'New Category' } })
      expect(nameInput.value).toBe('New Category')
    })
  })

  describe('DifficultyList', () => {
    const setup = () =>
      render(
        <BrowserRouter>
          <DifficultyList />
        </BrowserRouter>
      )

    test('renders difficulties page', () => {
      setup()
      
      expect(screen.getByText('Difficulties')).toBeInTheDocument()
    })
  })

  describe('QuestionTypeList', () => {
    const setup = () =>
      render(
        <BrowserRouter>
          <QuestionTypeList />
        </BrowserRouter>
      )

    test('renders question types page', () => {
      setup()
      
      expect(screen.getByText('Question Types')).toBeInTheDocument()
    })
  })

  describe('QuestionList', () => {
    const setup = () =>
      render(
        <BrowserRouter>
          <QuestionList />
        </BrowserRouter>
      )

    test('renders page title and search functionality', () => {
      setup()
      
      expect(screen.getByText('Questions')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument()
    })

    test('renders table with question data', () => {
      setup()
      
      // Check table headers
      expect(screen.getByText('Question')).toBeInTheDocument()
      expect(screen.getByText('Category')).toBeInTheDocument()
      expect(screen.getByText('Type')).toBeInTheDocument()
      expect(screen.getByText('Difficulty')).toBeInTheDocument()
    })

    test('renders action buttons for each question', () => {
      setup()
      
      // Check for preview, edit, delete, and restore buttons
      const previewButtons = screen.getAllByText('Preview')
      const editButtons = screen.getAllByText('Edit')
      const deleteButtons = screen.getAllByText('Delete')
      const restoreButtons = screen.queryAllByText('Restore')
      
      expect(previewButtons.length).toBeGreaterThan(0)
      expect(editButtons.length).toBeGreaterThan(0)
      expect(deleteButtons.length).toBeGreaterThan(0)
      // Restore buttons may or may not be present depending on the mock data
    })

    test('renders choose excel file button', () => {
      setup()
      
      const button = screen.getByText('Choose Excel File')
      expect(button).toBeInTheDocument()
      expect(button).toHaveClass('cursor-pointer')
    })
  })

  describe('QuestionForm', () => {
    const setup = () =>
      render(
        <BrowserRouter>
          <QuestionForm />
        </BrowserRouter>
      )

    test('renders form elements correctly', () => {
      setup()
      
      expect(screen.getByText('Question')).toBeInTheDocument()
      expect(screen.getByLabelText('Question')).toBeInTheDocument()
      expect(screen.getByLabelText('Category')).toBeInTheDocument()
      expect(screen.getByLabelText('Type')).toBeInTheDocument()
      expect(screen.getByLabelText('Difficulty')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
    })
  })

})