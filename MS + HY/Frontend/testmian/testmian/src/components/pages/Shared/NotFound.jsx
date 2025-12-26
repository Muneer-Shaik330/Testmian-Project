import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl p-6">
      <div className="rounded-card glass p-6 text-center">
        <h2 className="text-lg font-semibold text-slate-800">404 - Page Not Found</h2>
        <p className="mt-2 text-sm text-slate-600">The page you are looking for does not exist.</p>
        <Link className="mt-4 inline-block text-primary-700 hover:underline" to="/">Go Home</Link>
      </div>
    </div>
  )
}


