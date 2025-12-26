import React from 'react'
import Button from './Button.jsx'

export default function Modal({ open, title, children, onClose, onConfirm, confirmText = 'Confirm' }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/20" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-card glass p-6">
        {title && <h3 className="mb-4 text-lg font-semibold text-slate-800">{title}</h3>}
        <div className="mb-6">{children}</div>
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={onConfirm}>{confirmText}</Button>
        </div>
      </div>
    </div>
  )
}


