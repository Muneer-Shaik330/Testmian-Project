import React from 'react'
import { Search } from 'lucide-react'

export default function SearchBar({ placeholder = 'Search...', value, onChange, className = '' }) {
  return (
    <div className={`flex items-center gap-2 rounded-lg border border-slate-300 bg-white/70 px-3 py-2 shadow-soft dark:border-slate-600 dark:bg-slate-700/70 ${className}`}>
      <Search size={16} className="text-slate-400 dark:text-slate-400 flex-shrink-0" />
      <input
        className="w-full bg-transparent outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-400 text-sm"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
      />
    </div>
  )
}