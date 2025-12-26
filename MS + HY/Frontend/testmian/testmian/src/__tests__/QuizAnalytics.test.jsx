import React from 'react'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import QuizAnalytics from '../components/pages/Admin/QuizAnalytics.jsx'

// Mock localStorage
const mockLocalStorage = {
  'quizAnalyticsSummary': JSON.stringify({
    totalAttempts: 124,
    averageScore: 78.5,
    highestScore: 98,
    averageTime: '24:32',
    passPercentage: 82.3
  }),
  'quizAnalyticsCharts': JSON.stringify({
    scoreDistribution: [12, 19, 3, 5, 2, 3],
    attemptsOverTime: [65, 59, 80, 81, 56, 55, 40],
    correctPerQuestion: [85, 72, 90, 68, 77, 82]
  }),
  'quizQuestionAnalysis': JSON.stringify([
    { id: 1, question: 'What is JSX?', correctPercent: 85, difficulty: 'Easy', timeSpent: '1:20' },
    { id: 2, question: 'Explain Virtual DOM', correctPercent: 72, difficulty: 'Medium', timeSpent: '2:15' }
  ]),
  'quizUserAttempts': JSON.stringify([
    { id: 1, user: 'John Doe', score: 85, percentage: 85, time: '25:30', date: '2023-05-15', status: 'Pass' },
    { id: 2, user: 'Jane Smith', score: 92, percentage: 92, time: '22:15', date: '2023-05-14', status: 'Pass' }
  ])
}

Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: jest.fn((key) => mockLocalStorage[key] || null),
    setItem: jest.fn((key, value) => {
      mockLocalStorage[key] = value
    }),
    removeItem: jest.fn((key) => {
      delete mockLocalStorage[key]
    })
  },
  writable: true
})

const setup = () =>
  render(
    <BrowserRouter>
      <QuizAnalytics />
    </BrowserRouter>
  )

describe('QuizAnalytics', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // Reset mock localStorage
    Object.keys(mockLocalStorage).forEach(key => {
      delete mockLocalStorage[key]
    })
  })

  test('renders chart components with correct titles', async () => {
    setup()
    
    // Wait for loading to complete
    await screen.findByText('Score Distribution')
    
    expect(screen.getByText('Score Distribution')).toBeInTheDocument()
    expect(screen.getByText('Attempts Over Time')).toBeInTheDocument()
    expect(screen.getByText('Correct % Per Question')).toBeInTheDocument()
  })

  test('displays analytics summary cards', async () => {
    setup()
    
    // Wait for loading to complete
    await screen.findByText('124')
    
    expect(screen.getByText('124')).toBeInTheDocument() // Total Attempts
    expect(screen.getByText('78.5%')).toBeInTheDocument() // Average Score
    expect(screen.getByText('98%')).toBeInTheDocument() // Highest Score
  })

  test('loads data from localStorage', () => {
    setup()
    
    expect(localStorage.getItem).toHaveBeenCalledWith('quizAnalyticsSummary')
    expect(localStorage.getItem).toHaveBeenCalledWith('quizAnalyticsCharts')
    expect(localStorage.getItem).toHaveBeenCalledWith('quizQuestionAnalysis')
    expect(localStorage.getItem).toHaveBeenCalledWith('quizUserAttempts')
  })

  test('initializes localStorage with default data when empty', () => {
    // Clear mock localStorage
    Object.keys(mockLocalStorage).forEach(key => {
      delete mockLocalStorage[key]
    })
    
    setup()
    
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'quizAnalyticsSummary', 
      expect.stringContaining('"totalAttempts":124')
    )
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'quizAnalyticsCharts', 
      expect.stringContaining('"scoreDistribution"')
    )
  })
})