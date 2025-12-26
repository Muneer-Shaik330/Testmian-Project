import React from 'react'
import SelectField from '../common/SelectField.jsx'

export default function FilterBar({ items = [], onChange, className = '' }) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {items.map((f) => (
        <div key={f.name} className="min-w-[150px]">
          <SelectField
            label={f.label}
            options={f.options}
            onChange={(e) => onChange?.(f.name, e.target.value)}
            className="w-full dark:bg-slate-700/70"
          />
        </div>
      ))}
    </div>
  )
}