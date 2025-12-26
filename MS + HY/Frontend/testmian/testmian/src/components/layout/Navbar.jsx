import React, { useState, useRef, useEffect } from 'react'
import { APP_NAME } from '../../utils/constants.js'
import { useAuth } from '../../contexts/AuthContext.jsx'
import Button from '../common/Button.jsx'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTheme } from '../../contexts/ThemeContext.jsx'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { isDark, currentTheme, toggleTheme } = useTheme()
  
  const getThemeIcon = () => {
    switch(currentTheme) {
      case 'dark': return '🌙'
         case 'green': return '💚'
      default: return '☀️'
    }
  }
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const profileRef = useRef(null)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }


  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Close profile dropdown when navigating
  useEffect(() => {
    setIsProfileOpen(false)
  }, [location])


  // Ensure profile dropdown closes when user changes
  useEffect(() => {
    setIsProfileOpen(false)
  }, [user])

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-[#F1F5F7] dark:bg-slate-800 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-3 md:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary-200 to-primary-400 text-sm font-bold text-white">
            T
          </div>
          <span className="text-lg font-semibold tracking-wide text-slate-800 dark:text-slate-100">{APP_NAME}</span>
        </div>
        <div className="flex items-center gap-2">
          {isAuthenticated && (
            <>
              <span className="hidden text-sm text-slate-600 dark:text-slate-300 md:block">
                Hello, {user?.name || user?.email?.split('@')[0] || 'User'}
              </span>
              <Button 
                variant="outline" 
                onClick={handleLogout}
                className="flex items-center gap-2 px-2 py-1 text-sm dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <span>Logout</span>
              </Button>
              <button 
                onClick={toggleTheme}
                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                {getThemeIcon()}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
