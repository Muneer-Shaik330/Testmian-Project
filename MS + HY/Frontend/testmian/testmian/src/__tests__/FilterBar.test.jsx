import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import FilterBar from '../components/shared/FilterBar.jsx'

const setup = (props = {}) => {
  const defaultProps = {
    items: [
      { name: 'status', label: 'Status', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }] },
      { name: 'category', label: 'Category', options: [{ value: 'tech', label: 'Tech' }, { value: 'business', label: 'Business' }] }
    ],
    onChange: jest.fn()
  }
  
  return render(<FilterBar {...defaultProps} {...props} />)
}

describe('FilterBar', () => {
  test('renders filter select fields with correct labels', () => {
    setup()
    
    expect(screen.getByLabelText('Status')).toBeInTheDocument()
    expect(screen.getByLabelText('Category')).toBeInTheDocument()
  })

  test('renders select options correctly', () => {
    setup()
    
    const statusSelect = screen.getByLabelText('Status')
    const categorySelect = screen.getByLabelText('Category')
    
    expect(statusSelect.children).toHaveLength(2) // Active, Inactive
    expect(categorySelect.children).toHaveLength(2) // Tech, Business
  })

  test('calls onChange when select value changes', () => {
    const onChange = jest.fn()
    setup({ onChange })
    
    const statusSelect = screen.getByLabelText('Status')
    fireEvent.change(statusSelect, { target: { value: 'active' } })
    
    expect(onChange).toHaveBeenCalledWith('status', 'active')
  })

  test('handles empty items array', () => {
    const { container } = setup({ items: [] })
    
    // Should render without errors
    expect(container.firstChild).toBeInTheDocument()
  })

  test('handles missing onChange prop gracefully', () => {
    setup({ onChange: undefined })
    
    const statusSelect = screen.getByLabelText('Status')
    
    // Should not throw error when onChange is not provided
    expect(() => fireEvent.change(statusSelect, { target: { value: 'active' } })).not.toThrow()
  })

  test('renders with default empty items when not provided', () => {
    const { container } = setup({ items: undefined })
    
    // Should render without errors
    expect(container.firstChild).toBeInTheDocument()
  })
})