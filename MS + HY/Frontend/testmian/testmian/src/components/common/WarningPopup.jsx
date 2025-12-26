import React from 'react'

export default function WarningPopup({ show, message = 'Switching tabs will be recorded as a violation.' }) {
  if (!show) return null
  return (
    <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 max-w-sm rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 shadow-soft break-words">
      {message}
    </div>
  )
}


