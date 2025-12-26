import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import InviteCandidate from '../components/pages/SuperAdmin/InviteCandidate.jsx'

const setup = () =>
  render(
    <BrowserRouter>
      <InviteCandidate />
    </BrowserRouter>
  )

describe('InviteCandidate', () => {
  test('renders form elements correctly', () => {
    setup()
    
    expect(screen.getByText('Invite Candidate')).toBeInTheDocument()
    expect(screen.getByLabelText('Candidate Email')).toBeInTheDocument()
    expect(screen.getByText('Invitation Note (optional)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send Invite' })).toBeInTheDocument()
  })

  test('allows entering email and note', () => {
    setup()
    
    const emailInput = screen.getByLabelText('Candidate Email')
    const noteInput = screen.getByPlaceholderText('Add instructions or welcome message that will be included in the invite email.')
    
    fireEvent.change(emailInput, { target: { value: 'candidate@example.com' } })
    fireEvent.change(noteInput, { target: { value: 'Welcome to the assessment!' } })
    
    expect(emailInput.value).toBe('candidate@example.com')
    expect(noteInput.value).toBe('Welcome to the assessment!')
  })

  test('shows success message on form submission', () => {
    setup()
    
    const emailInput = screen.getByLabelText('Candidate Email')
    const noteInput = screen.getByPlaceholderText('Add instructions or welcome message that will be included in the invite email.')
    
    fireEvent.change(emailInput, { target: { value: 'candidate@example.com' } })
    fireEvent.change(noteInput, { target: { value: 'Welcome to the assessment!' } })
    
    const sendButton = screen.getByRole('button', { name: 'Send Invite' })
    fireEvent.click(sendButton)
    
    expect(screen.getByText('Candidate invite sent to candidate@example.com with note: "Welcome to the assessment!"')).toBeInTheDocument()
  })

  test('clears fields after successful submission', () => {
    setup()
    
    const emailInput = screen.getByLabelText('Candidate Email')
    const noteInput = screen.getByPlaceholderText('Add instructions or welcome message that will be included in the invite email.')
    
    fireEvent.change(emailInput, { target: { value: 'candidate@example.com' } })
    fireEvent.change(noteInput, { target: { value: 'Welcome!' } })
    
    const sendButton = screen.getByRole('button', { name: 'Send Invite' })
    fireEvent.click(sendButton)
    
    // Fields should be cleared after submission
    expect(emailInput.value).toBe('')
    expect(noteInput.value).toBe('')
  })

  test('handles submission with empty note', () => {
    setup()
    
    const emailInput = screen.getByLabelText('Candidate Email')
    fireEvent.change(emailInput, { target: { value: 'candidate@example.com' } })
    
    const sendButton = screen.getByRole('button', { name: 'Send Invite' })
    fireEvent.click(sendButton)
    
    expect(screen.getByText('Candidate invite sent to candidate@example.com with note: "No note"')).toBeInTheDocument()
  })
})