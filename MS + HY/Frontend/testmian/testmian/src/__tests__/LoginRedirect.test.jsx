import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import LoginContainer from '../components/pages/Auth/LoginContainer.jsx'

jest.spyOn(window.localStorage.__proto__, 'setItem')

test('login button present and validates', () => {
  render(
    <BrowserRouter>
      <LoginContainer />
    </BrowserRouter>
  )
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
  expect(screen.getByText(/required/i)).toBeInTheDocument()
})


