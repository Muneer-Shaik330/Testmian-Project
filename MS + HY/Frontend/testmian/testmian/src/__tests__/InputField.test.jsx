import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import InputField from '../components/common/InputField.jsx'

const setup = (props = {}) => {
  const defaultProps = {
    label: 'Test Input',
    value: '',
    onChange: jest.fn()
  }
  
  return render(<InputField {...defaultProps} {...props} />)
}

describe('InputField', () => {
  test('renders input field with label', () => {
    setup()
    
    expect(screen.getByLabelText('Test Input')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  test('renders input with correct type', () => {
    setup({ type: 'password' })
    
    const input = screen.getByLabelText('Test Input')
    expect(input).toHaveAttribute('type', 'password')
  })

  test('renders with default text type when type not provided', () => {
    setup()
    
    const input = screen.getByLabelText('Test Input')
    expect(input).toHaveAttribute('type', 'text')
  })

  test('displays value correctly', () => {
    setup({ value: 'test value' })
    
    const input = screen.getByLabelText('Test Input')
    expect(input).toHaveValue('test value')
  })

  test('calls onChange when input value changes', () => {
    const onChange = jest.fn()
    setup({ onChange })
    
    const input = screen.getByLabelText('Test Input')
    fireEvent.change(input, { target: { value: 'new value' } })
    
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  test('renders error message when provided', () => {
    setup({ error: 'This field is required' })
    
    expect(screen.getByText('This field is required')).toBeInTheDocument()
  })

  test('does not render error message when not provided', () => {
    setup()
    
    expect(screen.queryByText('This field is required')).not.toBeInTheDocument()
  })

  test('handles missing label gracefully', () => {
    setup({ label: undefined })
    
    // Should render without the label
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  test('handles missing onChange prop gracefully', () => {
    setup({ onChange: undefined })
    
    const input = screen.getByLabelText('Test Input')
    
    // Should not throw error when onChange is not provided
    expect(() => fireEvent.change(input, { target: { value: 'test' } })).not.toThrow()
  })

  test('passes additional props to input element', () => {
    setup({ placeholder: 'Enter text', required: true })
    
    const input = screen.getByLabelText('Test Input')
    expect(input).toHaveAttribute('placeholder', 'Enter text')
    expect(input).toHaveAttribute('required')
  })

  test('renders different input types correctly', () => {
    // Test email type
    const { rerender } = render(<InputField label="Email" type="email" />)
    let input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('type', 'email')
    
    // Test number type
    rerender(<InputField label="Age" type="number" />)
    input = screen.getByLabelText('Age')
    expect(input).toHaveAttribute('type', 'number')
  })
})