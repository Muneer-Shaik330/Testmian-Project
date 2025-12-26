import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import FormContainer from '../../shared/FormContainer.jsx'
import InputField from '../../common/InputField.jsx'
import Button from '../../common/Button.jsx'
import Toast from '../../common/Toast.jsx'
import { validateMagicLink, activateAdmin } from '../../../api/authService.js'
import { validatePassword, getPasswordStrength } from '../../../utils/passwordValidator.js'

export default function Activate() {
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
      
      // Check if token is valid and purpose is INVITE
      if (response.valid && response.purpose === 'INVITE') {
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
      const errorMessage = err.message || 'Invalid or expired magic link. Please request a new invitation link.'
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
      const response = await activateAdmin({
        token: token,
        password: password
      })

      setToast({ 
        message: response.message || 'Account activated successfully!', 
        type: 'success' 
      })
      
      // If JWT token is returned, store it and redirect to dashboard
      if (response.token) {
        // Store token in localStorage (you may want to use your auth context here)
        localStorage.setItem('token', response.token)
        
        // Redirect to admin dashboard after 2 seconds
        setTimeout(() => {
          navigate('/admin/dashboard')
        }, 2000)
      } else {
        // Redirect to login after 2 seconds
        setTimeout(() => {
          navigate('/admin/login')
        }, 2000)
      }
    } catch (err) {
      setToast({ 
        message: err.message || 'Account activation failed. Please try again.', 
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
      <div className="mx-auto max-w-lg p-6">
        <FormContainer title="Validating Invitation">
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Validating your invitation link...</p>
          </div>
        </FormContainer>
      </div>
    )
  }

  // Show error state if token is invalid
  if (!tokenValid || error) {
    return (
      <div className="mx-auto max-w-lg p-6">
        <FormContainer title="Invalid Invitation Link">
          <div className="text-center py-8">
            <div className="text-red-500 text-5xl mb-4">⚠️</div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Invalid or Expired Link
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              {error || 'This invitation link is invalid or has expired. Please contact your administrator for a new invitation.'}
            </p>
            <div className="space-y-3">
              <Button 
                onClick={() => navigate('/admin/login')}
                className="w-full"
              >
                Back to Login
              </Button>
            </div>
          </div>
        </FormContainer>
      </div>
    )
  }

  // Show activation form if token is valid
  return (
    <div className="mx-auto max-w-lg p-6">
      {toast && (
        <div className="mb-4">
          <Toast message={toast.message} type={toast.type} />
        </div>
      )}
      
      {userInfo && (
        <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>Activating account for:</strong> {userInfo.email}
          </p>
          {userInfo.fullName && (
            <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
              <strong>Name:</strong> {userInfo.fullName}
            </p>
          )}
        </div>
      )}
      
      <FormContainer title="Activate Your Account">
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
          Please set a password to activate your admin account.
        </p>
        <form onSubmit={onSubmit} className="space-y-6">
          {/* Password Field */}
          <div className="space-y-2">
            <InputField 
              label="Password" 
              type="password" 
              value={password} 
              onChange={handlePasswordChange}
              onBlur={() => setPasswordTouched(true)}
              required 
              disabled={loading}
              placeholder="Enter your password"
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
              placeholder="Confirm your password"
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
                Activating...
              </span>
            ) : (
              'Activate Account'
            )}
          </Button>
        </form>
        
        <div className="mt-4 text-center">
          <button 
            type="button"
            onClick={() => navigate('/admin/login')}
            className="text-sm text-primary-600 hover:underline dark:text-primary-400"
            disabled={loading}
          >
            Back to Login
          </button>
        </div>
      </FormContainer>
    </div>
  )
}

