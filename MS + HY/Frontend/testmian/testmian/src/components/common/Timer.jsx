import React, { useEffect } from 'react'

export default function Timer({ seconds, onTick, onComplete }) {
  useEffect(() => {
    if (seconds <= 0) {
      onComplete?.()
      return
    }
    const id = setTimeout(() => onTick?.(seconds - 1), 1000)
    return () => clearTimeout(id)
  }, [seconds, onTick, onComplete])

  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  const isLowTime = seconds <= 10
  
  return (
    <div className={`rounded-lg px-3 py-1 text-sm shadow-soft transition-colors ${
      isLowTime 
        ? 'bg-red-100 dark:bg-red-900/30 animate-pulse' 
        : 'bg-white/70 dark:bg-slate-800'
    }`}>
      Time Left: <span className={`font-semibold ${
        isLowTime 
          ? 'text-red-700 dark:text-red-300' 
          : 'text-primary-700 dark:text-primary-300'
      }`}>
        {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
      </span>
    </div>
  )
}


