import React from 'react'
import Button from '../common/Button.jsx'

export default function Pagination({ page = 1, totalPages = 1, onChange, className = '' }) {
  // Ensure totalPages is at least 1
  const safeTotalPages = Math.max(1, totalPages)
  const safePage = Math.min(Math.max(1, page), safeTotalPages)
  
  return (
    <div className={`mt-3 flex items-center justify-end gap-2 ${className}`}>
      <Button 
        variant="outline" 
        disabled={safePage <= 1} 
        onClick={() => onChange?.(safePage - 1)}
        className="dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        Prev
      </Button>
      <span className="text-sm text-slate-600 dark:text-slate-300">
        Page {safePage} of {safeTotalPages}
      </span>
      <Button 
        variant="outline" 
        disabled={safePage >= safeTotalPages} 
        onClick={() => onChange?.(safePage + 1)}
        className="dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        Next
      </Button>
    </div>
  )
}