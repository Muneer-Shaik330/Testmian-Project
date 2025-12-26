import React from 'react'

export default function Toast({ message, type = 'info' }) {
  const color =
    type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
    type === 'error' ? 'bg-red-50 text-red-700 border-red-200' :
    'bg-slate-50 text-slate-700 border-slate-200'
  if (!message) return null
  return (
    <div className={`rounded-lg border px-3 py-2 text-sm shadow-soft ${color}`}>
      {message}
    </div>
  )
}


