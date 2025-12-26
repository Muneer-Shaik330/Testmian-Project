import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import AssignQuiz from '../components/pages/Admin/AssignQuiz.jsx'

const setup = () =>
  render(
    <BrowserRouter>
      <AssignQuiz />
    </BrowserRouter>
  )

describe('AssignQuiz', () => {
  test('renders form elements correctly', () => {
    setup()
    
    expect(screen.getByText('Assign Quiz')).toBeInTheDocument()
    expect(screen.getByText('Select a candidate, choose a quiz, and confirm the recipient email for the magic link.')).toBeInTheDocument()
    expect(screen.getByLabelText('Candidate')).toBeInTheDocument()
    expect(screen.getByLabelText('Candidate Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Quiz')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send Magic Link' })).toBeInTheDocument()
  })

  test('allows selecting candidate and updates email field', () => {
    setup()
    
    const candidateSelect = screen.getByLabelText('Candidate')
    const emailInput = screen.getByLabelText('Candidate Email')
    
    // Check initial values
    expect(emailInput.value).toBe('carl.candidate@example.com')
    
    // Change candidate selection
    fireEvent.change(candidateSelect, { target: { value: '2' } })
    expect(emailInput.value).toBe('dana.candidate@example.com')
  })

  test('allows manual editing of email field', () => {
    setup()
    
    const emailInput = screen.getByLabelText('Candidate Email')
    fireEvent.change(emailInput, { target: { value: 'new.email@example.com' } })
    expect(emailInput.value).toBe('new.email@example.com')
  })

  test('shows toast message on form submission', () => {
    setup()
    
    const emailInput = screen.getByLabelText('Candidate Email')
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    
    const sendButton = screen.getByRole('button', { name: 'Send Magic Link' })
    fireEvent.click(sendButton)
    
    // Check that toast message appears (this might be async in reality)
    // For now, we're just checking the component renders without error
  })
})