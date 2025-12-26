import React from 'react'

export default function FileUpload({ accept = '.xlsx,.csv', onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white/60 px-4 py-6 text-sm text-slate-600 shadow-soft hover:bg-white/80">
      <input type="file" className="hidden" accept={accept} onChange={(e) => onChange?.(e.target.files?.[0])} />
      Click to upload or drag and drop spreadsheet
    </label>
  )
}


