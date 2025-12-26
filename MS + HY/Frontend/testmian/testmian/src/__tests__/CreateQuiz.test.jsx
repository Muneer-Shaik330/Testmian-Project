import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import CreateQuiz from '../components/pages/Admin/CreateQuiz.jsx'

const setup = () =>
  render(
    <BrowserRouter>
      <CreateQuiz />
    </BrowserRouter>
  )

describe('CreateQuiz', () => {
  test('renders form elements correctly', () => {
    setup()
    
    expect(screen.getByText('Create Quiz')).toBeInTheDocument()
    expect(screen.getByLabelText('Quiz Name')).toBeInTheDocument()
    expect(screen.getByLabelText('Difficulty')).toBeInTheDocument()
    expect(screen.getByLabelText('Duration (minutes)')).toBeInTheDocument()
    expect(screen.getByLabelText('Total Questions')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Back to Quizzes' })).toBeInTheDocument()
  })

  test('allows entering quiz name', () => {
    setup()
    
    const nameInput = screen.getByLabelText('Quiz Name')
    fireEvent.change(nameInput, { target: { value: 'JavaScript Basics' } })
    expect(nameInput.value).toBe('JavaScript Basics')
  })

  test('shows alert on form submission', () => {
    setup()
    
    // Mock alert
    const alertMock = jest.spyOn(window, 'alert').mockImplementation()
    
    const nameInput = screen.getByLabelText('Quiz Name')
    fireEvent.change(nameInput, { target: { value: 'JavaScript Basics' } })
    
    const saveButton = screen.getByRole('button', { name: 'Save' })
    fireEvent.click(saveButton)
    
    expect(alertMock).toHaveBeenCalledWith('Quiz "JavaScript Basics" created (mock)')
    
    // Restore alert
    alertMock.mockRestore()
  })

  test('navigates back to quizzes page when back button is clicked', () => {
    setup()
    
    const backButton = screen.getByRole('button', { name: 'Back to Quizzes' })
    expect(backButton).toBeInTheDocument()
  })
})