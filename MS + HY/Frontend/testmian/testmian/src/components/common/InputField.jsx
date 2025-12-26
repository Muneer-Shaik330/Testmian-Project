import React, { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function InputField({ label, type = 'text', error, className = '', ...props }) {
  const [showPassword, setShowPassword] = useState(false)
  
  const inputType = type === 'password' && showPassword ? 'text' : type

  return (
    <label className="block space-y-1.5">
      {label && <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>}
      <div className="relative">
        <input
          type={inputType}
          className={`w-full rounded-lg border border-slate-300 bg-white/70 px-4 py-2.5 text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-600 dark:bg-slate-700/70 dark:text-slate-100 dark:placeholder:text-slate-400 transition-all duration-200 ${
            type === 'password' ? 'pr-10' : ''
          } ${className}`}
          {...props}
        />
        {type === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>
      {error && <span className="text-xs text-red-600 dark:text-red-400">{error}</span>}
    </label>
  )
}