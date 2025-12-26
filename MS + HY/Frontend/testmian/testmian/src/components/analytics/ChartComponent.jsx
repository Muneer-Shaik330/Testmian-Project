import React from 'react'
import Card from '../layout/Card.jsx'

export default function ChartComponent({ title = 'Chart', children, className = '' }) {
  // Placeholder chart container (integrate with chart lib later)
  return (
    <Card className={`bg-white/70 dark:bg-slate-700/70 ${className}`}>
      <div className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">{title}</div>
      {children}
    </Card>
  )
}