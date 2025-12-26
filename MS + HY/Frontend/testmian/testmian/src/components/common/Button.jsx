import React from 'react'
import clsx from 'clsx'

const styles = {
  base: 'inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none',
  primary: 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-300 dark:bg-primary-700 dark:hover:bg-primary-800 dark:focus:ring-primary-500',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-300 dark:bg-red-700 dark:hover:bg-red-800 dark:focus:ring-red-500',
  outline: 'border border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700 dark:focus:ring-slate-500'
}

export default function Button({ variant = 'primary', className, children, ...props }) {
  return (
    <button className={clsx(styles.base, styles[variant], className)} {...props}>
      {children}
    </button>
  )
}