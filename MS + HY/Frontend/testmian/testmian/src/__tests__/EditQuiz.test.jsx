import React from 'react'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import EditQuiz from '../components/pages/Admin/EditQuiz.jsx'

const setup = () =>
  render(
    <BrowserRouter>
      <EditQuiz />
    </BrowserRouter>
  )

describe('EditQuiz', () => {
  test('renders the CreateQuiz component', () => {
    setup()
    
    // Since EditQuiz reuses CreateQuiz, it should render the same elements
    expect(screen.getByText('Create Quiz')).toBeInTheDocument()
    expect(screen.getByLabelText('Quiz Name')).toBeInTheDocument()
    expect(screen.getByLabelText('Difficulty')).toBeInTheDocument()
    expect(screen.getByLabelText('Duration (minutes)')).toBeInTheDocument()
    expect(screen.getByLabelText('Total Questions')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Back to Quizzes' })).toBeInTheDocument()
  })
})