import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import QuizDashboard from '../components/pages/Admin/QuizDashboard.jsx'

// Mock localStorage
const mockQuizzes = [
  { id: '1', name: 'Quiz 1', questions: 10, deleted: false },
  { id: '2', name: 'Quiz 2', questions: 15, deleted: false },
  { id: '3', name: 'Quiz 3', questions: 12, deleted: true }
]

beforeEach(() => {
  // Mock localStorage
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: jest.fn((key) => {
        if (key === 'quizzes') {
          return JSON.stringify(mockQuizzes)
        }
        return null
      }),
      setItem: jest.fn(),
      removeItem: jest.fn()
    },
    writable: true
  })
})

const setup = () =>
  render(
    <BrowserRouter>
      <QuizDashboard />
    </BrowserRouter>
  )

describe('QuizDashboard', () => {
  test('renders page title', () => {
    setup()
    
    expect(screen.getByText('Quizzes')).toBeInTheDocument()
  })

  test('renders create quiz button', () => {
    setup()
    
    expect(screen.getByRole('button', { name: 'Create Quiz' })).toBeInTheDocument()
  })

  test('renders table with quiz data without status column', () => {
    setup()
    
    // Check table headers (no Status column)
    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Questions')).toBeInTheDocument()
    expect(screen.getByText('Actions')).toBeInTheDocument()
    // Status column should not be present
    expect(screen.queryByText('Status')).not.toBeInTheDocument()
    
    // Check some quiz data
    expect(screen.getByText('Quiz 1')).toBeInTheDocument()
    expect(screen.getByText('Quiz 2')).toBeInTheDocument()
  })

  test('renders action links for each quiz', () => {
    setup()
    
    // Check for edit, delete and preview links for non-deleted quizzes
    const editLinks = screen.getAllByText('Edit')
    const previewLinks = screen.getAllByText('Preview')
    const deleteButtons = screen.getAllByText('Delete')
    
    expect(editLinks.length).toBeGreaterThan(0)
    expect(previewLinks.length).toBeGreaterThan(0)
    expect(deleteButtons.length).toBeGreaterThan(0)
  })
  
  test('shows restore button for deleted quizzes', () => {
    setup()
    
    // Check for restore buttons for deleted quizzes
    const restoreButtons = screen.getAllByText('Restore')
    expect(restoreButtons.length).toBeGreaterThan(0)
  })

  test('renders pagination controls', () => {
    setup()
    
    // Check pagination is rendered
    expect(screen.getByText('1')).toBeInTheDocument()
  })
})