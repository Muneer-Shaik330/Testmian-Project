import React from 'react'
import { render, screen } from '@testing-library/react'
import Toast from '../components/common/Toast.jsx'

const setup = (props = {}) => {
  const defaultProps = {
    message: 'This is a toast message',
    type: 'info'
  }
  
  return render(<Toast {...defaultProps} {...props} />)
}

describe('Toast', () => {
  test('renders toast with message', () => {
    setup()
    
    expect(screen.getByText('This is a toast message')).toBeInTheDocument()
  })

  test('renders info toast with correct styling', () => {
    setup({ type: 'info' })
    
    const toast = screen.getByText('This is a toast message')
    expect(toast).toHaveClass('bg-slate-50')
    expect(toast).toHaveClass('text-slate-700')
    expect(toast).toHaveClass('border-slate-200')
  })

  test('renders success toast with correct styling', () => {
    setup({ type: 'success' })
    
    const toast = screen.getByText('This is a toast message')
    expect(toast).toHaveClass('bg-emerald-50')
    expect(toast).toHaveClass('text-emerald-700')
    expect(toast).toHaveClass('border-emerald-200')
  })

  test('renders error toast with correct styling', () => {
    setup({ type: 'error' })
    
    const toast = screen.getByText('This is a toast message')
    expect(toast).toHaveClass('bg-red-50')
    expect(toast).toHaveClass('text-red-700')
    expect(toast).toHaveClass('border-red-200')
  })

  test('does not render when message is empty', () => {
    const { container } = setup({ message: '' })
    
    expect(container.firstChild).toBeNull()
  })

  test('does not render when message is null', () => {
    const { container } = setup({ message: null })
    
    expect(container.firstChild).toBeNull()
  })

  test('does not render when message is undefined', () => {
    const { container } = setup({ message: undefined })
    
    expect(container.firstChild).toBeNull()
  })

  test('renders with default info type when not provided', () => {
    setup({ type: undefined, message: 'Test message' })
    
    const toast = screen.getByText('Test message')
    expect(toast).toHaveClass('bg-slate-50')
  })

  test('handles special characters in message', () => {
    setup({ message: 'Error: Something went wrong!' })
    
    expect(screen.getByText('Error: Something went wrong!')).toBeInTheDocument()
  })

  test('renders long messages correctly', () => {
    const longMessage = 'This is a very long toast message that should still render correctly without any issues'
    setup({ message: longMessage })
    
    expect(screen.getByText(longMessage)).toBeInTheDocument()
  })
})