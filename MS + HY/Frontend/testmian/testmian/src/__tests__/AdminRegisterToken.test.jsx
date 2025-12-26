import React from 'react'
import { render, screen } from '@testing-library/react'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import AdminRegister from '../components/pages/Admin/AdminRegister.jsx'

test('blocks registration without token', () => {
  render(
    <BrowserRouter>
      <AdminRegister />
    </BrowserRouter>
  )
  expect(screen.getByText(/invitation required/i)).toBeInTheDocument()
})


