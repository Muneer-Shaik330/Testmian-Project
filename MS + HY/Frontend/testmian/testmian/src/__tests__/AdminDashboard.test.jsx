import React from 'react'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import AdminDashboard from '../components/pages/Admin/AdminDashboard.jsx'

const setup = () =>
  render(
    <BrowserRouter>
      <AdminDashboard />
    </BrowserRouter>
  )

describe('AdminDashboard', () => {
  test('renders analytics cards with correct labels and values', () => {
    setup()
    
    // Check analytics cards
    expect(screen.getByText('Active Quizzes')).toBeInTheDocument()
    expect(screen.getByText('6')).toBeInTheDocument()
    expect(screen.getByText('Candidates Today')).toBeInTheDocument()
    expect(screen.getByText('342')).toBeInTheDocument()
    expect(screen.getByText('Avg Score')).toBeInTheDocument()
    expect(screen.getByText('72%')).toBeInTheDocument()
    expect(screen.getByText('Violations')).toBeInTheDocument()
    expect(screen.getByText('9')).toBeInTheDocument()
  })

  test('renders chart components with correct titles', () => {
    setup()
    
    expect(screen.getByText('Weekly Participation')).toBeInTheDocument()
    expect(screen.getByText('Top Categories')).toBeInTheDocument()
  })

  test('displays all dashboard elements without errors', () => {
    setup()
    
    // Check that all main sections are rendered
    expect(screen.getByText('Active Quizzes')).toBeInTheDocument()
    expect(screen.getByText('Weekly Participation')).toBeInTheDocument()
  })
})