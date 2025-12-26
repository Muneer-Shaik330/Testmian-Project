import React from 'react'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import CandidateAnalytics from '../components/pages/Admin/CandidateAnalytics.jsx'

// Mock localStorage
const mockLocalStorage = {
  'candidateAnalyticsData': JSON.stringify({
    performanceData: [65, 70, 75, 80, 85, 90],
    categoryStrengths: [
      { category: 'JavaScript', strength: 85 },
      { category: 'React', strength: 78 },
      { category: 'CSS', strength: 92 }
    ]
  })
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
      <CandidateAnalytics />
    </BrowserRouter>
  )

describe('CandidateAnalytics', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('renders chart components with correct titles', () => {
    setup()
    
    expect(screen.getByText('Candidate Performance Over Time')).toBeInTheDocument()
    expect(screen.getByText('Category Strengths')).toBeInTheDocument()
  })

  test('displays analytics charts in a grid layout', () => {
    setup()
    
    // Check that both charts are rendered
    const charts = screen.getAllByText(/Candidate Performance Over Time|Category Strengths/)
    expect(charts).toHaveLength(2)
  })

  test('loads data from localStorage', () => {
    setup()
    
    expect(localStorage.getItem).toHaveBeenCalledWith('candidateAnalyticsData')
  })

  test('renders analytics page without errors', () => {
    setup()
    
    expect(screen.getByText('Candidate Performance Over Time')).toBeInTheDocument()
    expect(screen.getByText('Category Strengths')).toBeInTheDocument()
  })
})