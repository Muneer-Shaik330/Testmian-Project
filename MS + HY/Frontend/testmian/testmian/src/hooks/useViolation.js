import { useState } from 'react'

export default function useViolation() {
  const [violations, setViolations] = useState(0)
  const addViolation = () => setViolations((n) => n + 1)
  const reset = () => setViolations(0)
  return { violations, addViolation, reset }
}


