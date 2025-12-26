import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import FormContainer from '../../shared/FormContainer.jsx'
import InputField from '../../common/InputField.jsx'
import Button from '../../common/Button.jsx'
import api from '../../../api/api.js'

export default function AdminRegister() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token')
  const [valid, setValid] = useState(false)
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')

  useEffect(() => {
    let mounted = true
    if (!token) {
      setError('Invitation required. Please use the magic link from your email.')
      return () => { mounted = false }
    }
    api.get(`/invitations/${token}`).then(({ data }) => {
      if (mounted) setValid(data?.valid)
    }).catch(() => {
      if (mounted) {
        setError('Invalid or expired invitation.')
        setValid(false)
      }
    })
    return () => { mounted = false }
  }, [token])

  const onSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/auth/register', { token, name, password, role: 'admin' })
      navigate('/login')
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed')
    }
  }
  return (
    <div className="mx-auto max-w-lg p-6">
      <FormContainer title="Admin Registration" description="Accessible via invitation link only">
        {!token || !valid ? (
          <div className="rounded-card glass p-4 text-sm text-red-600">
            {error}
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <InputField label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <InputField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error && <div className="text-sm text-red-600">{error}</div>}
            <Button type="submit" className="w-full">Create Account</Button>
          </form>
        )}
      </FormContainer>
    </div>
  )
}
