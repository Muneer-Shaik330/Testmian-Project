import React from 'react'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import QuestionSettings from '../components/pages/Admin/QuestionSettings.jsx'

const setup = () =>
  render(
    <BrowserRouter>
      <QuestionSettings />
    </BrowserRouter>
  )

describe('QuestionSettings', () => {
  test('renders page title and description', () => {
    setup()
    
    expect(screen.getByText('Categories')).toBeInTheDocument()
    expect(screen.getByText('Manage question categories from a single workspace.')).toBeInTheDocument()
  })

  test('renders CategoryList component', () => {
    setup()
    
    // We should see CategoryList content
    expect(screen.getByText('Categories')).toBeInTheDocument()
  })

  test('displays categories section without errors', () => {
    setup()
    
    expect(screen.getByText('Categories')).toBeInTheDocument()
  })
})