import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import InviteAdmin from '../components/pages/SuperAdmin/InviteAdmin.jsx'

const setup = () =>
  render(
    <BrowserRouter>
      <InviteAdmin />
    </BrowserRouter>
  )

describe('InviteAdmin', () => {
  test('renders form elements correctly', () => {
    setup()
    
    expect(screen.getByText('Invite Admin')).toBeInTheDocument()
    expect(screen.getByLabelText('Admin Email')).toBeInTheDocument()
    expect(screen.getByText('Invitation Note (optional)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send Invite' })).toBeInTheDocument()
  })

  test('allows entering email and note', () => {
    setup()
    
    const emailInput = screen.getByLabelText('Admin Email')
    const noteInput = screen.getByPlaceholderText('Include context or onboarding details for this admin invite.')
    
    fireEvent.change(emailInput, { target: { value: 'admin@example.com' } })
    fireEvent.change(noteInput, { target: { value: 'Welcome to the team!' } })
    
    expect(emailInput.value).toBe('admin@example.com')
    expect(noteInput.value).toBe('Welcome to the team!')
  })

  test('shows success message on form submission', () => {
    setup()
    
    const emailInput = screen.getByLabelText('Admin Email')
    const noteInput = screen.getByPlaceholderText('Include context or onboarding details for this admin invite.')
    
    fireEvent.change(emailInput, { target: { value: 'admin@example.com' } })
    fireEvent.change(noteInput, { target: { value: 'Welcome to the team!' } })
    
    const sendButton = screen.getByRole('button', { name: 'Send Invite' })
    fireEvent.click(sendButton)
    
    expect(screen.getByText('Invitation sent to admin@example.com with note: "Welcome to the team!"')).toBeInTheDocument()
  })

  test('clears fields after successful submission', () => {
    setup()
    
    const emailInput = screen.getByLabelText('Admin Email')
    const noteInput = screen.getByPlaceholderText('Include context or onboarding details for this admin invite.')
    
    fireEvent.change(emailInput, { target: { value: 'admin@example.com' } })
    fireEvent.change(noteInput, { target: { value: 'Welcome!' } })
    
    const sendButton = screen.getByRole('button', { name: 'Send Invite' })
    fireEvent.click(sendButton)
    
    // Fields should be cleared after submission
    expect(emailInput.value).toBe('')
    expect(noteInput.value).toBe('')
  })

  test('handles submission with empty note', () => {
    setup()
    
    const emailInput = screen.getByLabelText('Admin Email')
    fireEvent.change(emailInput, { target: { value: 'admin@example.com' } })
    
    const sendButton = screen.getByRole('button', { name: 'Send Invite' })
    fireEvent.click(sendButton)
    
    expect(screen.getByText('Invitation sent to admin@example.com with note: "No note"')).toBeInTheDocument()
  })
})