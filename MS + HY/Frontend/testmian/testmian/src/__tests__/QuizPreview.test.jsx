import React from 'react'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import QuizPreview from '../components/pages/Admin/QuizPreview.jsx'

const setup = () =>
  render(
    <BrowserRouter>
      <QuizPreview />
    </BrowserRouter>
  )

describe('QuizPreview', () => {
  test('renders preview page with title and description', () => {
    setup()
    
    expect(screen.getByText('Quiz Preview')).toBeInTheDocument()
    expect(screen.getByText('Preview questions and settings before publishing.')).toBeInTheDocument()
  })
  
  test('renders back to quiz dashboard button', () => {
    setup()
    
    const backButton = screen.getByRole('button', { name: 'Back to Quiz Dashboard' })
    expect(backButton).toBeInTheDocument()
    expect(backButton.closest('a')).toHaveAttribute('href', '/admin/quizzes')
  })
})