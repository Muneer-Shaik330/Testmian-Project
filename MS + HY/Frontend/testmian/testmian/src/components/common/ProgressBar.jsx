import React from 'react'

export default function ProgressBar({ value = 0, max = 100 }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
      <div className="h-full bg-primary-500 transition-all" style={{ width: `${pct}%` }} />
    </div>
  )
}


