import React from 'react'

export default function Table({ columns = [], data = [], className = '' }) {
  return (
    <div className={`overflow-x-auto overflow-y-visible rounded-card glass ${className}`}>
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
        <thead className="bg-white/60 dark:bg-slate-700/60">
          <tr>
            {columns.map((c) => (
              <th 
                key={c.key} 
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                {c.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white/40 dark:divide-slate-700 dark:bg-slate-800/40">
          {data.length > 0 ? (
            data.map((row, idx) => (
              <tr 
                key={row.id || idx} 
                className="hover:bg-white/70 dark:hover:bg-slate-700/70"
              >
                {columns.map((c) => (
                  <td 
                    key={c.key} 
                    className={`px-4 py-3 text-sm text-slate-700 dark:text-slate-300 ${
                      c.key === 'actions' ? 'relative overflow-visible z-10' : ''
                    }`}
                    style={c.key === 'actions' ? { position: 'relative', zIndex: 10, overflow: 'visible' } : {}}
                  >
                    {typeof c.render === 'function' ? c.render(row[c.key], row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td 
                colSpan={columns.length} 
                className="px-4 py-8 text-center text-slate-500 dark:text-slate-400"
              >
                <div className="flex flex-col items-center justify-center">
                  <div className="text-lg font-medium">No data found</div>
                  <div className="mt-1 text-sm">Try adjusting your search or filter criteria</div>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}