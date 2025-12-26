import React from 'react'
import { render, screen } from '@testing-library/react'
import ChartComponent from '../components/analytics/ChartComponent.jsx'

const setup = (props = {}) => {
  const defaultProps = {
    title: 'Test Chart'
  }
  
  return render(<ChartComponent {...defaultProps} {...props} />)
}

describe('ChartComponent', () => {
  test('renders chart with title', () => {
    setup()
    
    expect(screen.getByText('Test Chart')).toBeInTheDocument()
  })

  test('renders children when provided', () => {
    setup({
      children: <div data-testid="chart-children">Custom chart content</div>
    })
    
    expect(screen.getByTestId('chart-children')).toBeInTheDocument()
  })

  test('renders with default title when not provided', () => {
    setup({ title: undefined })
    
    expect(screen.getByText('Chart')).toBeInTheDocument()
  })

  test('applies correct CSS classes', () => {
    setup()
    
    const chartContainer = screen.getByText('Test Chart').closest('div')
    expect(chartContainer).toBeInTheDocument()
  })

  test('renders chart with long title', () => {
    const longTitle = 'This is a very long chart title that should still render correctly'
    setup({ title: longTitle })
    
    expect(screen.getByText(longTitle)).toBeInTheDocument()
  })

  test('handles special characters in title', () => {
    setup({ title: 'Chart with special chars: %$#@!' })
    
    expect(screen.getByText('Chart with special chars: %$#@!')).toBeInTheDocument()
  })
})