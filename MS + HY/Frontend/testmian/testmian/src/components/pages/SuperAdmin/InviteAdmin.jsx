import React, { useState } from 'react';
import FormContainer from '../../shared/FormContainer.jsx';
import InputField from '../../common/InputField.jsx';
import Button from '../../common/Button.jsx';
import Toast from '../../common/Toast.jsx';
import { inviteAdmin as apiInviteAdmin } from '../../../api/userService.js';

export default function InviteAdmin() {
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Try to invite admin via API
      await apiInviteAdmin({
        email: email,
        fullName: email.split('@')[0], // Use part before @ as default name
      });
      
      setMsg(`Invitation sent to ${email}`);
      setEmail('');
      setNote('');
    } catch (err) {
      console.warn('Failed to invite admin via API:', err);
      setError('Failed to send invitation. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="max-w-3xl w-full">
      <FormContainer title="Invite Admin">
        <form onSubmit={submit} className="space-y-4">
          <InputField 
            label="Admin Email" 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
          <label className="block space-y-1.5">
            <span className="text-sm text-slate-700 dark:text-slate-300">Invitation Note (optional)</span>
            <textarea
              className="w-full rounded-lg border border-slate-300 bg-white/70 px-3 py-2 text-sm text-slate-800 shadow-soft focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-600 dark:bg-slate-700/70 dark:text-slate-100 dark:placeholder:text-slate-400"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Include context or onboarding details for this admin invite."
            />
          </label>
          <Button type="submit" disabled={loading}>
            {loading ? 'Sending Invite...' : 'Send Invite'}
          </Button>
          {msg && <Toast message={msg} type="success" />}
          {error && <Toast message={error} type="error" />}
        </form>
      </FormContainer>
    </div>
  );
}