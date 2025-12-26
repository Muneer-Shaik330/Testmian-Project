import React from 'react'
import { render, screen } from '@testing-library/react'
import { ThemeProvider, useTheme } from '../contexts/ThemeContext.jsx'

// Simple component to test theme context
const TestComponent = () => {
  const { isDark, toggleTheme } = useTheme()
  return (
    <div>
      <span data-testid="theme-status">{isDark ? 'dark' : 'light'}</span>
      <button onClick={toggleTheme} data-testid="toggle-theme">
        Toggle Theme
      </button>
    </div>
  )
}

describe('ThemeContext', () => {
  test('provides theme context to children', () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    )
    
    expect(screen.getByTestId('theme-status')).toBeInTheDocument()
    expect(screen.getByTestId('toggle-theme')).toBeInTheDocument()
  })
})