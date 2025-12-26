import React, { useState } from 'react'
import FormContainer from '../../shared/FormContainer.jsx'
import InputField from '../../common/InputField.jsx'
import Button from '../../common/Button.jsx'
import Toast from '../../common/Toast.jsx'

export default function InviteCandidate() {
  const [email, setEmail] = useState('')
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState('')
  const submit = (e) => {
    e.preventDefault()
    setMsg(`Candidate invite sent to ${email} with note: "${note || 'No note'}"`)
    setEmail('')
    setNote('')
  }
  return (
    <div className="max-w-xl">
      <FormContainer title="Invite Candidate">
        <form onSubmit={submit} className="space-y-4">
          <InputField label="Candidate Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label className="block space-y-1.5">
            <span className="text-sm text-slate-700">Invitation Note (optional)</span>
            <textarea
              className="w-full rounded-lg border border-slate-300 bg-white/70 px-3 py-2 text-sm text-slate-800 shadow-soft focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-200"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add instructions or welcome message that will be included in the invite email."
            />
          </label>
          <Button type="submit">Send Invite</Button>
          <Toast message={msg} type="success" />
        </form>
      </FormContainer>
    </div>
  )
}


