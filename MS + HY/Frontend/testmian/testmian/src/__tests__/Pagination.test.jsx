import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import Pagination from '../components/shared/Pagination.jsx'

const setup = (props = {}) => {
  const defaultProps = {
    page: 2,
    totalPages: 5,
    onChange: jest.fn()
  }
  
  return render(<Pagination {...defaultProps} {...props} />)
}

describe('Pagination', () => {
  test('renders pagination controls with correct page info', () => {
    setup()
    
    expect(screen.getByText('Prev')).toBeInTheDocument()
    expect(screen.getByText('Next')).toBeInTheDocument()
    expect(screen.getByText('Page 2 of 5')).toBeInTheDocument()
  })

  test('calls onChange with previous page when Prev button is clicked', () => {
    const onChange = jest.fn()
    setup({ onChange, page: 3 })
    
    const prevButton = screen.getByText('Prev')
    fireEvent.click(prevButton)
    
    expect(onChange).toHaveBeenCalledWith(2)
  })

  test('calls onChange with next page when Next button is clicked', () => {
    const onChange = jest.fn()
    setup({ onChange, page: 3 })
    
    const nextButton = screen.getByText('Next')
    fireEvent.click(nextButton)
    
    expect(onChange).toHaveBeenCalledWith(4)
  })

  test('disables Prev button on first page', () => {
    setup({ page: 1, totalPages: 5 })
    
    const prevButton = screen.getByText('Prev')
    expect(prevButton).toBeDisabled()
  })

  test('disables Next button on last page', () => {
    setup({ page: 5, totalPages: 5 })
    
    const nextButton = screen.getByText('Next')
    expect(nextButton).toBeDisabled()
  })

  test('enables both buttons when not on first or last page', () => {
    setup({ page: 3, totalPages: 5 })
    
    const prevButton = screen.getByText('Prev')
    const nextButton = screen.getByText('Next')
    
    expect(prevButton).not.toBeDisabled()
    expect(nextButton).not.toBeDisabled()
  })

  test('handles missing onChange prop gracefully', () => {
    setup({ onChange: undefined })
    
    const prevButton = screen.getByText('Prev')
    const nextButton = screen.getByText('Next')
    
    // Should not throw errors when onChange is not provided
    expect(() => fireEvent.click(prevButton)).not.toThrow()
    expect(() => fireEvent.click(nextButton)).not.toThrow()
  })

  test('renders with default props when not provided', () => {
    render(<Pagination />)
    
    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument()
    const prevButton = screen.getByText('Prev')
    const nextButton = screen.getByText('Next')
    expect(prevButton).toBeDisabled()
    expect(nextButton).toBeDisabled()
  })
})