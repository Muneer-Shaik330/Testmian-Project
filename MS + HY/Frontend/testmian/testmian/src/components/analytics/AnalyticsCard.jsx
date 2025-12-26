import React from 'react'
import Card from '../layout/Card.jsx'

export default function AnalyticsCard({ label, value, delta, icon: Icon }) {
  return (
    <Card className="bg-white/70 dark:bg-slate-700/70">
      <div className="flex items-center justify-between">
        <div>
          
      <div className="text-sm text-slate-600 dark:text-slate-300">{label}</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">{value}</div>
          {typeof delta !== 'undefined' && (
            <div className={`mt-2 text-xs ${delta >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
              {delta >= 0 ? '+' : ''}{delta}% vs last week
            </div>
          )}
        </div>
        {Icon && (
          <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/30">
            <Icon className="text-primary-600 dark:text-primary-400" size={20} />
          </div>
        )}
      </div>
    </Card>
  )
}