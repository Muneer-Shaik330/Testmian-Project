import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import FormContainer from '../../shared/FormContainer.jsx';
import InputField from '../../common/InputField.jsx';
import Button from '../../common/Button.jsx';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import loginIllustration from '../../../assets/login1.png';
import { useTheme } from '../../../contexts/ThemeContext.jsx';
import { loginUser } from '../../../api/authService.js';

export default function LoginContainer() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { isDark, currentTheme, toggleTheme } = useTheme();
  
  const getThemeIcon = () => {
    switch(currentTheme) {
      case 'dark': return '🌙'  
      default: return '☀️'      
    }
  };
  
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.email || !formData.password) {
      setError('Email and Password are required');
      return;
    }
    setLoading(true);
    
    try {
      // First try to login with the API
      const deviceInfo = navigator.userAgent || 'Web Browser';
      const ipAddress = '127.0.0.1'; // You can implement IP detection logic here
      
      const response = await loginUser({
        email: formData.email,
        password: formData.password,
        deviceInfo: deviceInfo,
        ipAddress: ipAddress
      });
      
      // Handle the new session response format
      let sessionData = null;
      let token = null;
      let userInfo = null;
      
      // Check if response has the new session format
      if (response.sessionToken) {
        // New session-based response format
        sessionData = response;
        token = response.sessionToken;
        userInfo = {
          id: response.userId,
          email: response.email,
          role: response.roleName,
          name: response.fullName || response.email?.split('@')[0] || 'User',
          fullName: response.fullName
        };
      } else if (response.token) {
        // Legacy JWT token response
        token = response.token;
        
        // Import getUserFromToken to decode JWT early
        const { getUserFromToken } = await import('../../../utils/jwt.js');
        userInfo = getUserFromToken(response.token);
      }
      
      if (userInfo && token) {
        // Use the session data and user info for login
        const loginResult = await login(userInfo, token, sessionData);
        
        // Calculate redirect path based on user role
        const userRole = loginResult.role?.toLowerCase();
        const redirectPath = userRole === 'superadmin' ? '/superadmin/dashboard' : '/admin/dashboard';
        
        // Add a small delay to ensure state is updated before navigation
        setTimeout(() => {
          navigate(redirectPath, { replace: true });
        }, 100);
      } else {
        setError('Invalid response from server');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Invalid credentials');
    }
    
    setLoading(false);
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (!forgotPasswordEmail || !forgotPasswordEmail.trim()) {
      setToast({ 
        message: 'Please enter your email address', 
        type: 'error' 
      });
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(forgotPasswordEmail)) {
      setToast({ 
        message: 'Please enter a valid email address', 
        type: 'error' 
      });
      return;
    }

    setLoading(true);
    
    try {
      // Import the API function dynamically to avoid circular dependencies
      const { requestPasswordReset } = await import('../../../api/authService.js');
      
      // Call the API to request password reset
      const response = await requestPasswordReset({ email: forgotPasswordEmail.trim() });
      
      // Show success message
      setToast({ 
        message: response.message || 'Password reset request sent to Super Admin for approval. You will receive an email once approved.', 
        type: 'success' 
      });
      
      
      // Hide toast after 5 seconds and return to login
      setTimeout(() => {
        setToast(null);
        setLoading(false);
        setShowForgotPassword(false);
        setForgotPasswordEmail('');
      }, 5000);
    } catch (error) {
      setToast({ 
        message: error.message || 'Failed to send password reset request. Please try again.', 
        type: 'error' 
      });
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-primary-50 px-4 py-8 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-card bg-white/70 shadow-soft backdrop-blur md:grid-cols-2 dark:bg-slate-800/70">
        <div className="relative hidden bg-gradient-to-br from-slate-50 to-primary-50 p-8 md:block dark:from-slate-700 dark:to-slate-800">
          <div className="mx-auto flex h-full max-w-md flex-col justify-center">
            <img 
              src={loginIllustration} 
              alt="Testmian Login" 
              className="mx-auto mb-6 h-56 w-56 object-contain"
            />
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Assessment & Hiring Suite</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Streamlined quiz management, secure candidate assessments, and actionable analytics for modern teams.
            </p>
          </div>
          <div className="pointer-events-none absolute inset-0 rounded-card ring-1 ring-inset ring-white/40 dark:ring-slate-700/40" />
        </div>
        <div className="bg-white/80 p-8 dark:bg-slate-800/80">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 text-lg font-semibold text-white shadow-soft">
                T
              </div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {showForgotPassword ? 'Reset Your Password' : 'Welcome to Testmian'}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {showForgotPassword ? 'Enter your email to reset your password' : 'Sign in to continue'}
              </p>
            </div>
            
            {toast && (
              <div className="mb-4">
                <div className={`rounded-md px-3 py-2 text-sm ${
                  toast.type === 'success' 
                    ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-200' 
                    : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-200'
                }`}>
                  {toast.message}
                </div>
              </div>
            )}
            
            <div className="relative overflow-hidden">
              {/* Login Form */}
              <div className={`transition-transform duration-300 ease-in-out ${showForgotPassword ? '-translate-x-full' : 'translate-x-0'}`}>
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <InputField 
                    label="Email" 
                    type="email" 
                    name="email"
                    value={formData.email} 
                    onChange={handleInputChange} 
                    required 
                  />
                  <InputField 
                    label="Password" 
                    type="password" 
                    name="password"
                    value={formData.password} 
                    onChange={handleInputChange} 
                    required 
                  />
                  {error && <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-200">{error}</div>}
                  <div className="flex items-center justify-between">
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? 'Signing in...' : 'Sign in'}
                    </Button>
                    <Button variant="outline" onClick={toggleTheme} className="ml-2 px-1.5 py-1 text-sm dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700">
                      {getThemeIcon()}
                    </Button>
                  </div>
                  <div className="mt-4 text-center">
                    <button 
                      type="button"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-sm text-primary-600 hover:underline dark:text-primary-400"
                    >
                      Forgot Password?
                    </button>
                  </div>
                </form>
              </div>
              
              {/* Forgot Password Form */}
              <div className={`absolute inset-0 transition-transform duration-300 ease-in-out ${showForgotPassword ? 'translate-x-0' : 'translate-x-full'}`}>
                <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                  <InputField 
                    label="Email" 
                    type="email" 
                    value={forgotPasswordEmail} 
                    onChange={(e) => setForgotPasswordEmail(e.target.value)} 
                    required 
                  />
                  <div className="rounded-md bg-blue-50 p-4 text-sm text-blue-800 dark:bg-blue-900/30 dark:text-blue-200">
                    <p>
                      <strong>Note:</strong> For Admin accounts, your request goes to a Super Admin for approval. Super Admins can reset directly.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" className="flex-1" disabled={loading}>
                      {loading ? 'Processing...' : 'Send Reset Request'}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowForgotPassword(false)}
                      className="flex-1 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                    >
                      Back to Login
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}