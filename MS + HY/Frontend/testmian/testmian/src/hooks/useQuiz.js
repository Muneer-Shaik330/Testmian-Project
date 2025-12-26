import { useState } from 'react'

export default function useQuiz(initial = { durationSec: 900, totalQuestions: 20 }) {
  const [timeLeft, setTimeLeft] = useState(initial.durationSec)
  const [current, setCurrent] = useState(1)
  const [answers, setAnswers] = useState({})

  const updateAnswer = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }))
  }

  const next = () => setCurrent((c) => Math.min(c + 1, initial.totalQuestions))
  const prev = () => setCurrent((c) => Math.max(c - 1, 1))

  return { timeLeft, setTimeLeft, current, next, prev, answers, updateAnswer, total: initial.totalQuestions }
}


