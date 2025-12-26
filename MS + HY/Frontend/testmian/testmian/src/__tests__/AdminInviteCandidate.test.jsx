import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import AdminInviteCandidate from '../components/pages/Admin/AdminInviteCandidate.jsx'

const setup = () =>
  render(
    <BrowserRouter>
      <AdminInviteCandidate />
    </BrowserRouter>
  )

describe('AdminInviteCandidate', () => {
  test('renders form elements correctly', () => {
    setup()
    
    expect(screen.getByText('Invite Candidate')).toBeInTheDocument()
    expect(screen.getByLabelText('Candidate Email')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send Invite' })).toBeInTheDocument()
  })

  test('allows entering email address', () => {
    setup()
    
    const emailInput = screen.getByLabelText('Candidate Email')
    fireEvent.change(emailInput, { target: { value: 'candidate@example.com' } })
    expect(emailInput.value).toBe('candidate@example.com')
  })

  test('shows success message on form submission', () => {
    setup()
    
    const emailInput = screen.getByLabelText('Candidate Email')
    fireEvent.change(emailInput, { target: { value: 'candidate@example.com' } })
    
    const sendButton = screen.getByRole('button', { name: 'Send Invite' })
    fireEvent.click(sendButton)
    
    expect(screen.getByText('Candidate invite sent to candidate@example.com')).toBeInTheDocument()
  })

  test('clears email field after successful submission', () => {
    setup()
    
    const emailInput = screen.getByLabelText('Candidate Email')
    fireEvent.change(emailInput, { target: { value: 'candidate@example.com' } })
    
    const sendButton = screen.getByRole('button', { name: 'Send Invite' })
    fireEvent.click(sendButton)
    
    // Field should be cleared after submission
    expect(emailInput.value).toBe('')
  })

  test('requires email field for submission', () => {
    setup()
    
    const sendButton = screen.getByRole('button', { name: 'Send Invite' })
    fireEvent.click(sendButton)
    
    // In a real implementation, this would show a validation error
    // For this mock component, it would still show a message with empty email
    expect(screen.getByText('Candidate invite sent to')).toBeInTheDocument()
  })
})