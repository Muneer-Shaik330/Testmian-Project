import React, { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext()

const THEME_STORAGE_KEY = 'testmian-theme-preference'

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

export const ThemeProvider = ({ children }) => {
  const themes = ['light', 'dark']
  
  const [currentTheme, setCurrentTheme] = useState(() => {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY)
    if (savedTheme && themes.includes(savedTheme)) {
      return savedTheme
    }
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return 'light'
  })

  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY)
    if (savedTheme && themes.includes(savedTheme)) {
      setCurrentTheme(savedTheme)
    }
  }, [])

  // Apply theme to document whenever it changes
  useEffect(() => {
    // Remove all theme classes
    document.documentElement.classList.remove(...themes)
    // Add current theme class
    if (currentTheme !== 'light') {
      document.documentElement.classList.add(currentTheme)
    }
    localStorage.setItem(THEME_STORAGE_KEY, currentTheme)
  }, [currentTheme])

  const toggleTheme = () => {
    const currentIndex = themes.indexOf(currentTheme)
    const nextIndex = (currentIndex + 1) % themes.length
    setCurrentTheme(themes[nextIndex])
  }

  const setTheme = (theme) => {
    if (themes.includes(theme)) {
      setCurrentTheme(theme)
    }
  }

  // Backward compatibility
  const isDark = currentTheme === 'dark'

  return (
    <ThemeContext.Provider value={{ 
      isDark, 
      currentTheme, 
      toggleTheme, 
      setTheme,
      themes 
    }}>
      {children}
    </ThemeContext.Provider>
  )
}