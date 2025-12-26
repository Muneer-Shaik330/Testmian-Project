import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import FormContainer from '../../shared/FormContainer.jsx'
import InputField from '../../common/InputField.jsx'
import Button from '../../common/Button.jsx'
import Toast from '../../common/Toast.jsx'
import { validateMagicLink, magicLinkResetPassword } from '../../../api/authService.js'
import { validatePassword, getPasswordStrength } from '../../../utils/passwordValidator.js'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [token, setToken] = useState(null)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)
  const [validating, setValidating] = useState(true)
  const [tokenValid, setTokenValid] = useState(false)
  const [userInfo, setUserInfo] = useState(null)
  const [error, setError] = useState(null)
  const [passwordErrors, setPasswordErrors] = useState([])
  const [passwordTouched, setPasswordTouched] = useState(false)
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false)

  // Validate token on component mount
  useEffect(() => {
    const tokenFromUrl = searchParams.get('token')
    
    if (!tokenFromUrl) {
      setError('No token provided. Please use the link from your email.')
      setValidating(false)
      return
    }

    setToken(tokenFromUrl)
    validateToken(tokenFromUrl)
    
  }, [searchParams])

  const validateToken = async (tokenToValidate) => {
    try {
      setValidating(true)
      setError(null)
      
      const response = await validateMagicLink(tokenToValidate)
      
      // Check if token is valid and purpose is RESET_PASSWORD
      if (response.valid && response.purpose === 'RESET_PASSWORD') {
        setTokenValid(true)
        setUserInfo({
          email: response.email,
          fullName: response.fullName,
          role: response.role
        })
      } else {
        setError('Invalid magic link. This link may be for a different purpose.')
        setTokenValid(false)
      }
    } catch (err) {
      const errorMessage = err.message || 'Invalid or expired magic link. Please request a new password reset link.'
      setError(errorMessage)
      setTokenValid(false)
    } finally {
      setValidating(false)
    }
  }

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value
    setPassword(newPassword)
    setPasswordTouched(true)
    
    // Validate password in real-time
    const validation = validatePassword(newPassword)
    setPasswordErrors(validation.errors)
    
    // Clear confirm password error if passwords now match
    if (newPassword === confirmPassword && confirmPasswordTouched) {
      setToast(null)
    }
  }

  const handleConfirmPasswordChange = (e) => {
    const newConfirmPassword = e.target.value
    setConfirmPassword(newConfirmPassword)
    setConfirmPasswordTouched(true)
    
    // Clear toast if passwords match
    if (newConfirmPassword === password) {
      setToast(null)
    }
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    
    if (!token) {
      setToast({ 
        message: 'Token is missing. Please use the link from your email.', 
        type: 'error' 
      })
      return
    }

    // Validate password
    const passwordValidation = validatePassword(password)
    if (!passwordValidation.isValid) {
      setPasswordErrors(passwordValidation.errors)
      setPasswordTouched(true)
      setToast({ 
        message: 'Please fix password validation errors', 
        type: 'error' 
      })
      return
    }

    // Validate passwords match
    if (password !== confirmPassword) {
      setConfirmPasswordTouched(true)
      setToast({ 
        message: 'Passwords do not match', 
        type: 'error' 
      })
      return
    }

    setLoading(true)
    setToast(null)

    try {
      const response = await magicLinkResetPassword({
        token: token,
        newPassword: password
      })

      setToast({ 
        message: response.message || 'Password reset successful!', 
        type: 'success' 
      })
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login')
      }, 2000)
    } catch (err) {
      setToast({ 
        message: err.message || 'Password reset failed. Please try again.', 
        type: 'error' 
      })
      setLoading(false)
    }
  }

  const passwordValidation = validatePassword(password)
  const passwordStrength = getPasswordStrength(password)
  const isPasswordValid = passwordValidation.isValid
  const passwordsMatch = password === confirmPassword
  const canSubmit = tokenValid && isPasswordValid && passwordsMatch && password.length > 0 && confirmPassword.length > 0

  // Show loading state while validating token
  if (validating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-8">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600 dark:border-primary-800 dark:border-t-primary-400 mb-6"></div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Validating Magic Link
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                Please wait while we verify your reset link...
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Show error state if token is invalid
  if (!tokenValid || error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-8 py-6 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/30 dark:to-orange-900/30 border-b border-red-200 dark:border-red-800">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center">
                    <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Invalid or Expired Link
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    This magic link cannot be used
                  </p>
                </div>
              </div>
            </div>
            
            <div className="px-8 py-6">
              <div className="mb-6">
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {error || 'This magic link is invalid or has expired. Please request a new password reset link from the login page.'}
                </p>
              </div>
              
              <div className="space-y-3">
                <Button 
                  onClick={() => navigate('/login')}
                  className="w-full py-3 text-base font-semibold"
                >
                  Back to Login
                </Button>
                <button 
                  onClick={() => navigate('/login')}
                  className="w-full text-sm font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200 py-2"
                >
                  Request New Reset Link from SuperAdmin
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Show reset password form if token is valid
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        {/* Toast Notification */}
        {toast && (
          <div className="mb-6 animate-in slide-in-from-top-5 duration-300">
            <Toast message={toast.message} type={toast.type} />
          </div>
        )}
        
        {/* User Info Banner */}
        {userInfo && (
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-xl border border-blue-200 dark:border-blue-800 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-blue-900 dark:text-blue-100 uppercase tracking-wide">
                  Resetting Password For
                </p>
                <p className="text-sm font-semibold text-blue-800 dark:text-blue-200 truncate mt-0.5">
                  {userInfo.email}
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Main Form Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-8 py-6 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Reset Password
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Enter your new password below
            </p>
          </div>
          
          <form onSubmit={onSubmit} className="px-8 py-6 space-y-6">
            {/* New Password Field */}
            <div className="space-y-2">
              <InputField 
                label="New Password" 
                type="password" 
                value={password} 
                onChange={handlePasswordChange}
                onBlur={() => setPasswordTouched(true)}
                required 
                disabled={loading}
                className={`transition-all duration-200 ${
                  passwordTouched && !isPasswordValid && password 
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200 dark:border-red-600 dark:focus:ring-red-900' 
                    : passwordTouched && isPasswordValid && password
                    ? 'border-green-400 focus:border-green-500 focus:ring-green-200 dark:border-green-600 dark:focus:ring-green-900'
                    : ''
                }`}
              />
              
              {/* Password Requirements Hint (Before Touch) */}
              {!passwordTouched && (
                <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Password Requirements:
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                      Minimum 8 characters
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                      At least 1 uppercase letter (A-Z)
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                      At least 1 special symbol (@ # $ % ! ^ & * ( ) _ + etc)
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                      At least 2 digits (0-9)
                    </li>
                  </ul>
                </div>
              )}
              
              {/* Password Validation Messages */}
              {passwordTouched && password && (
                <div className="mt-3 space-y-3">
                  {/* Validation Errors/Success */}
                  {passwordErrors.length > 0 ? (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                      <ul className="space-y-1.5">
                        {passwordErrors.map((err, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm text-red-700 dark:text-red-300">
                            <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            <span>{err}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800 flex items-center gap-2">
                      <svg className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm font-medium text-green-700 dark:text-green-300">
                        Password meets all requirements
                      </span>
                    </div>
                  )}
                  
                  {/* Password Strength Indicator */}
                  {password && (
                    <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Password Strength
                        </span>
                        <span className={`text-xs font-bold uppercase tracking-wide ${
                          passwordStrength === 'weak' ? 'text-red-600 dark:text-red-400' :
                          passwordStrength === 'medium' ? 'text-yellow-600 dark:text-yellow-400' :
                          'text-green-600 dark:text-green-400'
                        }`}>
                          {passwordStrength}
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-500 ease-out rounded-full ${
                            passwordStrength === 'weak' ? 'bg-gradient-to-r from-red-400 to-red-600 w-1/3' :
                            passwordStrength === 'medium' ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 w-2/3' :
                            'bg-gradient-to-r from-green-400 to-green-600 w-full'
                          }`}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-2">
              <InputField 
                label="Confirm Password" 
                type="password" 
                value={confirmPassword} 
                onChange={handleConfirmPasswordChange}
                onBlur={() => setConfirmPasswordTouched(true)}
                required 
                disabled={loading}
                className={`transition-all duration-200 ${
                  confirmPasswordTouched && !passwordsMatch && confirmPassword
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200 dark:border-red-600 dark:focus:ring-red-900'
                    : confirmPasswordTouched && passwordsMatch && confirmPassword
                    ? 'border-green-400 focus:border-green-500 focus:ring-green-200 dark:border-green-600 dark:focus:ring-green-900'
                    : ''
                }`}
              />
              
              {/* Confirm Password Validation */}
              {confirmPasswordTouched && confirmPassword && (
                <div className="mt-2">
                  {passwordsMatch ? (
                    <div className="p-2.5 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800 flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm font-medium text-green-700 dark:text-green-300">
                        Passwords match
                      </span>
                    </div>
                  ) : (
                    <div className="p-2.5 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800 flex items-center gap-2">
                      <svg className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm font-medium text-red-700 dark:text-red-300">
                        Passwords do not match
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <Button 
                type="submit" 
                className="w-full py-3 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed" 
                disabled={loading || !canSubmit}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Resetting Password...
                  </span>
                ) : (
                  'Reset Password'
                )}
              </Button>
            </div>
          </form>
          
          {/* Footer */}
          <div className="px-8 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700">
            <div className="text-center">
              <button 
                type="button"
                onClick={() => navigate('/login')}
                className="text-sm font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200 inline-flex items-center gap-1"
                disabled={loading}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
