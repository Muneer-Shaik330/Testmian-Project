import React from 'react'

export default function Card({ children, className = '' }) {
  return <div className={`rounded-card glass p-4 overflow-visible ${className}`} style={{ overflow: 'visible' }}>{children}</div>
}