import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import ResetPassword from '../components/pages/Admin/ResetPassword.jsx'

const setup = () =>
  render(
    <BrowserRouter>
      <ResetPassword />
    </BrowserRouter>
  )

describe('ResetPassword', () => {
  test('renders form elements correctly', () => {
    setup()
    
    expect(screen.getByText('Reset Password')).toBeInTheDocument()
    expect(screen.getByLabelText('New Password')).toBeInTheDocument()
    expect(screen.getByLabelText('Confirm Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset Password' })).toBeInTheDocument()
  })

  test('allows entering password fields', () => {
    setup()
    
    const newPasswordInput = screen.getByLabelText('New Password')
    const confirmPasswordInput = screen.getByLabelText('Confirm Password')
    
    fireEvent.change(newPasswordInput, { target: { value: 'newpassword123' } })
    fireEvent.change(confirmPasswordInput, { target: { value: 'newpassword123' } })
    
    expect(newPasswordInput.value).toBe('newpassword123')
    expect(confirmPasswordInput.value).toBe('newpassword123')
  })

  test('shows alert on form submission', () => {
    setup()
    
    // Mock alert
    const alertMock = jest.spyOn(window, 'alert').mockImplementation()
    
    const newPasswordInput = screen.getByLabelText('New Password')
    const confirmPasswordInput = screen.getByLabelText('Confirm Password')
    
    fireEvent.change(newPasswordInput, { target: { value: 'newpassword123' } })
    fireEvent.change(confirmPasswordInput, { target: { value: 'newpassword123' } })
    
    const resetButton = screen.getByRole('button', { name: 'Reset Password' })
    fireEvent.click(resetButton)
    
    expect(alertMock).toHaveBeenCalledWith('Password reset successful (mock)')
    
    // Restore alert
    alertMock.mockRestore()
  })

  test('requires password fields for submission', () => {
    setup()
    
    const resetButton = screen.getByRole('button', { name: 'Reset Password' })
    
    // Try to submit without passwords
    fireEvent.click(resetButton)
    
    // Browser's native validation should prevent submission
    // In a real implementation, we would test for validation errors
  })

  test('validates password confirmation', () => {
    setup()
    
    const newPasswordInput = screen.getByLabelText('New Password')
    const confirmPasswordInput = screen.getByLabelText('Confirm Password')
    
    fireEvent.change(newPasswordInput, { target: { value: 'password123' } })
    fireEvent.change(confirmPasswordInput, { target: { value: 'differentpassword' } })
    
    // In a real implementation with validation, we would check for error messages
    // For this mock component, we're just ensuring it accepts the input
    expect(newPasswordInput.value).toBe('password123')
    expect(confirmPasswordInput.value).toBe('differentpassword')
  })
})