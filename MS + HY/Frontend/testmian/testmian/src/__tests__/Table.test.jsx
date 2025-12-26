import React from 'react'
import { render, screen } from '@testing-library/react'
import Table from '../components/layout/Table.jsx'

const setup = (props = {}) => {
  const defaultProps = {
    columns: [
      { key: 'id', title: 'ID' },
      { key: 'name', title: 'Name' },
      { key: 'email', title: 'Email' }
    ],
    data: [
      { id: 1, name: 'John Doe', email: 'john@example.com' },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com' }
    ]
  }
  
  return render(<Table {...defaultProps} {...props} />)
}

describe('Table', () => {
  test('renders table with correct headers', () => {
    setup()
    
    expect(screen.getByText('ID')).toBeInTheDocument()
    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Email')).toBeInTheDocument()
  })

  test('renders table with correct data', () => {
    setup()
    
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('john@example.com')).toBeInTheDocument()
    expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    expect(screen.getByText('jane@example.com')).toBeInTheDocument()
  })

  test('renders correct number of rows', () => {
    setup()
    
    const rows = screen.getAllByRole('row')
    // +1 for header row
    expect(rows).toHaveLength(3)
  })

  test('handles empty data array', () => {
    setup({ data: [] })
    
    // Should still render headers
    expect(screen.getByText('ID')).toBeInTheDocument()
    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Email')).toBeInTheDocument()
    
    // Should not have data rows (just header)
    const rows = screen.getAllByRole('row')
    expect(rows).toHaveLength(1)
  })

  test('handles empty columns array', () => {
    setup({ columns: [], data: [] })
    
    // Should render table structure without errors
    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()
  })

  test('renders with default empty arrays when not provided', () => {
    setup({ columns: undefined, data: undefined })
    
    // Should render without errors
    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()
  })

  test('renders custom cell content when render function is provided', () => {
    const columns = [
      { key: 'id', title: 'ID' },
      { key: 'name', title: 'Name' },
      { 
        key: 'actions', 
        title: 'Actions',
        render: (value, row) => <button data-testid={`edit-${row.id}`}>Edit</button>
      }
    ]
    
    setup({ columns })
    
    expect(screen.getByTestId('edit-1')).toBeInTheDocument()
    expect(screen.getByTestId('edit-2')).toBeInTheDocument()
  })

  test('handles column without render function', () => {
    const columns = [
      { key: 'id', title: 'ID' },
      { key: 'name', title: 'Name' },
      { key: 'email', title: 'Email' }
    ]
    
    setup({ columns })
    
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('jane@example.com')).toBeInTheDocument()
  })

  test('applies correct CSS classes', () => {
    setup()
    
    const table = screen.getByRole('table')
    expect(table).toHaveClass('min-w-full')
    expect(table).toHaveClass('divide-y')
  })

  test('handles data with missing keys gracefully', () => {
    const data = [
      { id: 1, name: 'John Doe' }, // Missing email
      { id: 2, email: 'jane@example.com' } // Missing name
    ]
    
    setup({ data })
    
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('jane@example.com')).toBeInTheDocument()
  })

  test('renders long text content correctly', () => {
    const data = [
      { id: 1, name: 'A very long name that should still render correctly', email: 'email@example.com' }
    ]
    
    setup({ data })
    
    expect(screen.getByText('A very long name that should still render correctly')).toBeInTheDocument()
  })
})