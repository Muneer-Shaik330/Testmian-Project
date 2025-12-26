import React, { useState } from 'react'

export default function Tabs({ tabs = [], onChange, defaultIndex = 0 }) {
  const [active, setActive] = useState(defaultIndex)
  const handleClick = (idx) => {
    setActive(idx)
    onChange?.(idx)
  }
  return (
    <div>
      <div className="flex gap-2 rounded-lg bg-white/70 p-1 shadow-soft dark:bg-slate-700/60">
        {tabs.map((t, idx) => (
          <button
            key={t}
            className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
              idx === active 
                ? 'bg-primary-600 text-white shadow' 
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-600'
            }`}
            onClick={() => handleClick(idx)}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}