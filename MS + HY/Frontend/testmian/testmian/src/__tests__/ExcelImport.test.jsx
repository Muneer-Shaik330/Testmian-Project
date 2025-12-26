import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import ExcelImport from '../components/pages/QuestionBank/ExcelImport.jsx'

// Mock the QuestionContext
const mockAddQuestion = jest.fn()
jest.mock('../contexts/QuestionContext.jsx', () => ({
  useQuestions: () => ({
    addQuestion: mockAddQuestion
  })
}))

// Mock localStorageUtils
jest.mock('../utils/localStorage.js', () => ({
  addQuestion: jest.fn()
}))

describe('ExcelImport', () => {
  const mockOnImportComplete = jest.fn()
  
  const setup = (props = {}) =>
    render(
      <BrowserRouter>
        <ExcelImport onImportComplete={mockOnImportComplete} {...props} />
      </BrowserRouter>
    )

  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('renders choose file button', () => {
    setup()
    
    const button = screen.getByText('Choose Excel File')
    expect(button).toBeInTheDocument()
    expect(button).toHaveClass('cursor-pointer')
  })

  test('shows file input when button is clicked', () => {
    setup()
    
    const fileInput = screen.getByLabelText('Choose Excel File')
    expect(fileInput).toBeInTheDocument()
    expect(fileInput).toHaveAttribute('type', 'file')
    expect(fileInput).toHaveAttribute('accept', '.xlsx,.xls,.csv')
  })

  test('displays instructions after file selection', () => {
    setup()
    
    // Initially, instructions should not be visible
    expect(screen.queryByText(/Upload an Excel or CSV file/i)).not.toBeInTheDocument()
    
    // Simulate file selection
    const fileInput = screen.getByLabelText('Choose Excel File')
    const file = new File(['question,category,difficulty,optionA,optionB,optionC,optionD,correctOption'], 'questions.csv', { type: 'text/csv' })
    
    fireEvent.change(fileInput, { target: { files: [file] } })
    
    // Instructions should now be visible
    expect(screen.getByText(/Upload an Excel or CSV file/i)).toBeInTheDocument()
  })

  test('shows importing status when processing file', () => {
    setup()
    
    const fileInput = screen.getByLabelText('Choose Excel File')
    const file = new File(['question,category,difficulty,optionA,optionB,optionC,optionD,correctOption'], 'questions.csv', { type: 'text/csv' })
    
    fireEvent.change(fileInput, { target: { files: [file] } })
    
    expect(screen.getByText('Processing file...')).toBeInTheDocument()
  })

  test('displays success message after import', async () => {
    // Mock the addQuestion function to return a successful result
    const localStorageUtils = require('../utils/localStorage.js')
    localStorageUtils.addQuestion.mockImplementation((question) => ({ ...question, id: 'new-id' }))
    
    setup()
    
    const fileInput = screen.getByLabelText('Choose Excel File')
    const fileContent = `question,category,difficulty,optionA,optionB,optionC,optionD,correctOption
What is React?,JavaScript,medium,Library,Framework,Language,Tool,A
What is JSX?,React,medium,Extension,Syntax,Language,Tool,A`
    const file = new File([fileContent], 'questions.csv', { type: 'text/csv' })
    
    fireEvent.change(fileInput, { target: { files: [file] } })
    
    // Wait for the import to complete
    await screen.findByText(/Successfully imported/i)
    
    expect(screen.getByText(/Successfully imported 2 out of 2 questions/i)).toBeInTheDocument()
    expect(mockOnImportComplete).toHaveBeenCalled()
  })

  test('displays error message for invalid file format', async () => {
    setup()
    
    const fileInput = screen.getByLabelText('Choose Excel File')
    const file = new File(['invalid,content'], 'invalid.csv', { type: 'text/csv' })
    
    fireEvent.change(fileInput, { target: { files: [file] } })
    
    // Wait for the error message
    await screen.findByText(/No valid questions found/i)
    
    expect(screen.getByText(/No valid questions found/i)).toBeInTheDocument()
  })
})