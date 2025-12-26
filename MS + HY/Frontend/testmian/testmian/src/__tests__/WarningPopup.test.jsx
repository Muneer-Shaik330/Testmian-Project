import React from 'react'
import { render, screen } from '@testing-library/react'
import WarningPopup from '../components/common/WarningPopup.jsx'

test('renders warning when show is true', () => {
  render(<WarningPopup show={true} />)
  expect(screen.getByText(/violation/i)).toBeInTheDocument()
})


