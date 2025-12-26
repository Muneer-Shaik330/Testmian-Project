import React from 'react'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import QuizPage from '../components/pages/Candidate/QuizPage.jsx'

test('shows timer and progress', () => {
  render(
    <BrowserRouter>
      <QuizPage />
    </BrowserRouter>
  )
  expect(screen.getByText(/Time Left/i)).toBeInTheDocument()
  expect(screen.getByText(/Question 1 of/)).toBeInTheDocument()
})


