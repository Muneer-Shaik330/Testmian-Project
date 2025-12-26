import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import ConfirmationDialog from '../components/shared/ConfirmationDialog.jsx'

const setup = (props = {}) => {
  const defaultProps = {
    open: true,
    title: 'Confirm Action',
    message: 'Are you sure you want to proceed?',
    onCancel: jest.fn(),
    onConfirm: jest.fn()
  }
  
  return render(<ConfirmationDialog {...defaultProps} {...props} />)
}

describe('ConfirmationDialog', () => {
  test('renders dialog with correct title and message', () => {
    setup()
    
    expect(screen.getByText('Confirm Action')).toBeInTheDocument()
    expect(screen.getByText('Are you sure you want to proceed?')).toBeInTheDocument()
  })

  test('renders with default title and message when not provided', () => {
    setup({ title: undefined, message: undefined })
    
    expect(screen.getByText('Confirm')).toBeInTheDocument()
    expect(screen.getByText('Are you sure?')).toBeInTheDocument()
  })

  test('calls onCancel when cancel button is clicked', () => {
    const onCancel = jest.fn()
    setup({ onCancel })
    
    const cancelButton = screen.getByText('Cancel')
    fireEvent.click(cancelButton)
    
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  test('calls onConfirm when confirm button is clicked', () => {
    const onConfirm = jest.fn()
    setup({ onConfirm })
    
    const confirmButton = screen.getByText('Confirm')
    fireEvent.click(confirmButton)
    
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  test('does not render when open is false', () => {
    const { container } = setup({ open: false })
    
    // When open is false, nothing should be rendered
    expect(container.firstChild).toBeNull()
  })

  test('handles missing callback functions gracefully', () => {
    setup({ onCancel: undefined, onConfirm: undefined })
    
    // Should not throw errors when callbacks are not provided
    expect(screen.getByText('Confirm Action')).toBeInTheDocument()
    
    // Clicking buttons should not cause errors
    const cancelButton = screen.getByText('Cancel')
    const confirmButton = screen.getByText('Confirm')
    
    expect(() => fireEvent.click(cancelButton)).not.toThrow()
    expect(() => fireEvent.click(confirmButton)).not.toThrow()
  })
})