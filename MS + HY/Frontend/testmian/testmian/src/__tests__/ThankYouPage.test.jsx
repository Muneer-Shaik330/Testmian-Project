import React from 'react'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import ThankYouPage from '../components/pages/Candidate/ThankYouPage.jsx'

const setup = () =>
  render(
    <BrowserRouter>
      <ThankYouPage />
    </BrowserRouter>
  )

describe('ThankYouPage', () => {
  test('renders thank you message', () => {
    setup()
    
    expect(screen.getByText('Thank You!')).toBeInTheDocument()
    expect(screen.getByText('Your answers have been submitted. You can close this window.')).toBeInTheDocument()
  })

  test('renders back to home link', () => {
    setup()
    
    const homeLink = screen.getByText('Back to Home')
    expect(homeLink).toBeInTheDocument()
    expect(homeLink).toHaveAttribute('href', '/')
  })

  test('displays thank you page without errors', () => {
    setup()
    
    expect(screen.getByText('Thank You!')).toBeInTheDocument()
    expect(screen.getByText('Back to Home')).toBeInTheDocument()
  })
})