import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import SearchBar from '../components/common/SearchBar.jsx'

const setup = (props = {}) => {
  const defaultProps = {
    value: '',
    onChange: jest.fn()
  }
  
  return render(<SearchBar {...defaultProps} {...props} />)
}

describe('SearchBar', () => {
  test('renders search input with default placeholder', () => {
    setup()
    
    const input = screen.getByPlaceholderText('Search...')
    expect(input).toBeInTheDocument()
  })

  test('renders search input with custom placeholder', () => {
    setup({ placeholder: 'Find items...' })
    
    const input = screen.getByPlaceholderText('Find items...')
    expect(input).toBeInTheDocument()
  })

  test('displays value correctly', () => {
    setup({ value: 'search term' })
    
    const input = screen.getByPlaceholderText('Search...')
    expect(input).toHaveValue('search term')
  })

  test('calls onChange when input value changes', () => {
    const onChange = jest.fn()
    setup({ onChange })
    
    const input = screen.getByPlaceholderText('Search...')
    fireEvent.change(input, { target: { value: 'new search' } })
    
    expect(onChange).toHaveBeenCalledWith('new search')
  })

  test('handles missing onChange prop gracefully', () => {
    setup({ onChange: undefined })
    
    const input = screen.getByPlaceholderText('Search...')
    
    // Should not throw error when onChange is not provided
    expect(() => fireEvent.change(input, { target: { value: 'test' } })).not.toThrow()
  })

  test('renders with default empty value when not provided', () => {
    setup({ value: undefined })
    
    const input = screen.getByPlaceholderText('Search...')
    expect(input).toHaveValue('')
  })

  test('renders with default placeholder when not provided', () => {
    setup({ placeholder: undefined })
    
    const input = screen.getByPlaceholderText('Search...')
    expect(input).toBeInTheDocument()
  })

  test('passes additional props to input element', () => {
    setup({ 'data-testid': 'search-input' })
    
    const input = screen.getByTestId('search-input')
    expect(input).toBeInTheDocument()
  })
})