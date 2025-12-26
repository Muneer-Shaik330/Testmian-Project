import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import SuperAdminDashboard from '../components/pages/SuperAdmin/SuperAdminDashboard.jsx'

const setup = () =>
  render(
    <BrowserRouter>
      <SuperAdminDashboard />
    </BrowserRouter>
  )

describe('SuperAdminDashboard', () => {
  test('renders analytics cards with correct labels and values', () => {
    setup()
    
    // Check analytics cards
    expect(screen.getByText('Total Admins')).toBeInTheDocument()
    expect(screen.getByText('12')).toBeInTheDocument()
    expect(screen.getByText('Active Candidates')).toBeInTheDocument()
    expect(screen.getByText('1,234')).toBeInTheDocument()
    expect(screen.getByText('Quizzes Scheduled')).toBeInTheDocument()
    expect(screen.getByText('28')).toBeInTheDocument()
  })

  test('renders chart component with correct title', () => {
    setup()
    
    expect(screen.getByText('System Activity Overview')).toBeInTheDocument()
  })

  test('renders users table with correct headers', () => {
    setup()
    
    expect(screen.getByText('Users')).toBeInTheDocument()
    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Email')).toBeInTheDocument()
    expect(screen.getByText('Role')).toBeInTheDocument()
    expect(screen.getByText('Status')).toBeInTheDocument()
  })

  test('renders invite user button', () => {
    setup()
    
    const inviteButton = screen.getByRole('button', { name: 'Invite User' })
    expect(inviteButton).toBeInTheDocument()
  })

  test('opens invite modal when invite button is clicked', () => {
    setup()
    
    const inviteButton = screen.getByRole('button', { name: 'Invite User' })
    fireEvent.click(inviteButton)
    
    expect(screen.getByText('Invite User')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByText('Role')).toBeInTheDocument()
  })
})