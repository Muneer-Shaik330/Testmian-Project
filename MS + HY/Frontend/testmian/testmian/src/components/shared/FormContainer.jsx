import React from 'react'
import Card from '../layout/Card.jsx'

export default function FormContainer({ title, description, children }) {
  return (
    <div className="space-y-4">
      {(title || description) && (
        <div>
          {title && <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{title}</h2>}
          {description && <p className="text-sm text-slate-600 dark:text-slate-400">{description}</p>}
        </div>
      )}
      <Card>
        <div className="space-y-4">{children}</div>
      </Card>
    </div>
  )
}