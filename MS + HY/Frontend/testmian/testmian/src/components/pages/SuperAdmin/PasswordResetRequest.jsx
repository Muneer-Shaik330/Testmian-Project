import React, { useState } from 'react'
import FormContainer from '../../shared/FormContainer.jsx'
import InputField from '../../common/InputField.jsx'
import Button from '../../common/Button.jsx'
import Toast from '../../common/Toast.jsx'
import { sendAdminForgotLink } from '../../../api/userService.js'

export default function PasswordResetRequest() {
  const [adminEmail, setAdminEmail] = useState('')
  const [optionalMessage, setOptionalMessage] = useState('')
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Basic validation
    if (!adminEmail || !adminEmail.trim()) {
      setToast({ 
        message: 'Please enter the admin email address', 
        type: 'error' 
      })
      return
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(adminEmail)) {
      setToast({ 
        message: 'Please enter a valid email address', 
        type: 'error' 
      })
      return
    }

    setLoading(true)
    setToast(null)

    try {
      // Call the API to send password reset magic link
      const response = await sendAdminForgotLink({ adminEmail: adminEmail.trim() })
      
      // Show success message
      setToast({ 
        message: `Password reset magic link has been sent to ${response.adminEmail || adminEmail}. The link will expire in 24 hours.`, 
        type: 'success' 
      })
      
      // Reset form
      setAdminEmail('')
      setOptionalMessage('')
      
      // Hide toast after 5 seconds
      setTimeout(() => {
        setToast(null)
        setLoading(false)
      }, 5000)
    } catch (error) {
      setToast({ 
        message: error.message || 'Failed to send password reset link. Please try again.', 
        type: 'error' 
      })
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg p-6">
      {toast && (
        <div className="mb-4">
          <Toast message={toast.message} type={toast.type} />
        </div>
      )}
      
      <FormContainer title="Password Reset Request">
        <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200 dark:bg-blue-900/30 dark:border-blue-800">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>Instructions:</strong> Enter the admin's email address to send them a password reset magic link. The admin will receive an email with a link to reset their password.
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField 
            label="Admin Email" 
            type="email" 
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
            required 
            placeholder="Enter admin email address"
            disabled={loading}
          />
          
          <InputField 
            label="Optional Message" 
            type="textarea" 
            value={optionalMessage}
            onChange={(e) => setOptionalMessage(e.target.value)}
            placeholder="Enter optional message (if any)"
            rows={4}
            disabled={loading}
          />
          
          <div className="pt-2">
            <Button type="submit" className="w-full py-2" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Magic Link'}
            </Button>
          </div>
        </form>
      </FormContainer>
    </div>
  )
}