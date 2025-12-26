import React from 'react'

export default function SelectField({ label, options = [], error, ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>}
      <select
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-primary-400"
        {...props}
      >
        {options.map((opt, index) => (
          <option 
            key={opt.value !== undefined && opt.value !== null ? opt.value : `option-${index}`} 
            value={opt.value !== undefined && opt.value !== null ? opt.value : ''}
            disabled={opt.disabled || false}
            className="text-sm bg-white text-slate-800 dark:bg-slate-700 dark:text-slate-100"
          >
            {opt.label || 'Select an option'}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-red-600 dark:text-red-400">{error}</span>}
    </label>
  )
}