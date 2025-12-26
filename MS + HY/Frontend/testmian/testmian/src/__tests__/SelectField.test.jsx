import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import SelectField from '../components/common/SelectField.jsx'

const setup = (props = {}) => {
  const defaultProps = {
    label: 'Test Select',
    options: [
      { value: 'option1', label: 'Option 1' },
      { value: 'option2', label: 'Option 2' },
      { value: 'option3', label: 'Option 3' }
    ],
    value: '',
    onChange: jest.fn()
  }
  
  return render(<SelectField {...defaultProps} {...props} />)
}

describe('SelectField', () => {
  test('renders select field with label', () => {
    setup()
    
    expect(screen.getByLabelText('Test Select')).toBeInTheDocument()
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  test('renders options correctly', () => {
    setup()
    
    const select = screen.getByLabelText('Test Select')
    expect(select.children).toHaveLength(3)
    
    expect(screen.getByText('Option 1')).toBeInTheDocument()
    expect(screen.getByText('Option 2')).toBeInTheDocument()
    expect(screen.getByText('Option 3')).toBeInTheDocument()
  })

  test('displays selected value correctly', () => {
    setup({ value: 'option2' })
    
    const select = screen.getByLabelText('Test Select')
    expect(select).toHaveValue('option2')
  })

  test('calls onChange when selection changes', () => {
    const onChange = jest.fn()
    setup({ onChange })
    
    const select = screen.getByLabelText('Test Select')
    fireEvent.change(select, { target: { value: 'option2' } })
    
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  test('renders error message when provided', () => {
    setup({ error: 'Please select an option' })
    
    expect(screen.getByText('Please select an option')).toBeInTheDocument()
  })

  test('does not render error message when not provided', () => {
    setup()
    
    expect(screen.queryByText('Please select an option')).not.toBeInTheDocument()
  })

  test('handles empty options array', () => {
    setup({ options: [] })
    
    const select = screen.getByLabelText('Test Select')
    expect(select.children).toHaveLength(0)
  })

  test('handles missing label gracefully', () => {
    setup({ label: undefined })
    
    // Should render without the label
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  test('handles missing onChange prop gracefully', () => {
    setup({ onChange: undefined })
    
    const select = screen.getByLabelText('Test Select')
    
    // Should not throw error when onChange is not provided
    expect(() => fireEvent.change(select, { target: { value: 'option1' } })).not.toThrow()
  })

  test('passes additional props to select element', () => {
    setup({ required: true, 'data-testid': 'test-select' })
    
    const select = screen.getByTestId('test-select')
    expect(select).toHaveAttribute('required')
  })

  test('renders with default empty options when not provided', () => {
    setup({ options: undefined })
    
    const select = screen.getByLabelText('Test Select')
    expect(select.children).toHaveLength(0)
  })
})