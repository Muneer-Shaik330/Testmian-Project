import React, { useState } from 'react';
import FormContainer from '../../shared/FormContainer.jsx';
import InputField from '../../common/InputField.jsx';
import Button from '../../common/Button.jsx';
import Toast from '../../common/Toast.jsx';
import { createCandidate } from '../../../api/userService.js';

export default function AdminInviteCandidate() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Try to create candidate via API
      const response = await createCandidate({
        email: email,
        fullName: email.split('@')[0] // Use part before @ as default name
      });
      
      setMsg(`Candidate invite sent to ${email}`);
      setEmail('');
    } catch (err) {
      console.warn('Failed to invite candidate via API:', err);
      setError('Failed to invite candidate. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="max-w-xl">
      <FormContainer title="Invite Candidate">
        <form onSubmit={submit} className="space-y-4">
          <InputField 
            label="Candidate Email" 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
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