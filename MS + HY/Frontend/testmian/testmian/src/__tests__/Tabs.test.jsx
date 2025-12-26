import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import Tabs from '../components/common/Tabs.jsx'

const setup = (props = {}) => {
  const defaultProps = {
    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
    onChange: jest.fn(),
    defaultIndex: 0
  }
  
  return render(<Tabs {...defaultProps} {...props} />)
}

describe('Tabs', () => {
  test('renders tabs with correct labels', () => {
    setup()
    
    expect(screen.getByText('Tab 1')).toBeInTheDocument()
    expect(screen.getByText('Tab 2')).toBeInTheDocument()
    expect(screen.getByText('Tab 3')).toBeInTheDocument()
  })

  test('activates first tab by default', () => {
    setup()
    
    const activeTab = screen.getByText('Tab 1').closest('button')
    expect(activeTab).toHaveClass('bg-primary-600')
    expect(activeTab).toHaveClass('text-white')
  })

  test('activates specified default tab', () => {
    setup({ defaultIndex: 1 })
    
    const activeTab = screen.getByText('Tab 2').closest('button')
    expect(activeTab).toHaveClass('bg-primary-600')
    expect(activeTab).toHaveClass('text-white')
    
    const inactiveTab = screen.getByText('Tab 1').closest('button')
    expect(inactiveTab).not.toHaveClass('bg-primary-600')
  })

  test('calls onChange with correct index when tab is clicked', () => {
    const onChange = jest.fn()
    setup({ onChange })
    
    const tab2 = screen.getByText('Tab 2')
    fireEvent.click(tab2)
    
    expect(onChange).toHaveBeenCalledWith(1)
  })

  test('updates active tab when clicked', () => {
    const onChange = jest.fn()
    setup({ onChange })
    
    const tab2 = screen.getByText('Tab 2')
    fireEvent.click(tab2)
    
    const activeTab = screen.getByText('Tab 2').closest('button')
    expect(activeTab).toHaveClass('bg-primary-600')
    expect(activeTab).toHaveClass('text-white')
    
    const inactiveTab = screen.getByText('Tab 1').closest('button')
    expect(inactiveTab).not.toHaveClass('bg-primary-600')
  })

  test('handles empty tabs array', () => {
    const { container } = setup({ tabs: [] })
    
    // Should render without errors
    expect(container.firstChild).toBeInTheDocument()
  })

  test('handles missing onChange prop gracefully', () => {
    setup({ onChange: undefined })
    
    const tab2 = screen.getByText('Tab 2')
    
    // Should not throw error when onChange is not provided
    expect(() => fireEvent.click(tab2)).not.toThrow()
  })

  test('renders with default empty tabs when not provided', () => {
    const { container } = setup({ tabs: undefined })
    
    // Should render without errors
    expect(container.firstChild).toBeInTheDocument()
  })

  test('renders with default index 0 when not provided', () => {
    setup({ defaultIndex: undefined })
    
    const activeTab = screen.getByText('Tab 1').closest('button')
    expect(activeTab).toHaveClass('bg-primary-600')
  })
})