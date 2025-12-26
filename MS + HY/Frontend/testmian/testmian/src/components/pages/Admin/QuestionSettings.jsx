import React from 'react'
import Card from '../../layout/Card.jsx'
import CategoryList from '../QuestionBank/CategoryList.jsx'

export default function QuestionSettings() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Categories</h2>
        <p className="text-sm text-slate-600">
          Manage question categories from a single workspace.
        </p>
      </div>
      <Card>
        <div className="space-y-4">
          <div className="rounded-card bg-white/70 p-4 shadow-soft">
            <CategoryList embedded />
          </div>
        </div>
      </Card>
    </div>
  )
}