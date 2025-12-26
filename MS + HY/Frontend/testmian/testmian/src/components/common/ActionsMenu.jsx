import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'

/**
 * ActionsMenu - A reusable dropdown menu for table row actions
 * @param {Object} props
 * @param {Array} props.actions - Array of action objects: { label, onClick, to, icon, className, disabled }
 * @param {string} props.ariaLabel - Accessibility label for the menu button
 */
export default function ActionsMenu({ actions = [], ariaLabel = 'Actions menu' }) {
  const [isOpen, setIsOpen] = useState(false)
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, vertical: 'bottom', horizontal: 'right' })
  const menuRef = useRef(null)
  const portalMenuRef = useRef(null)
  const buttonRef = useRef(null)
  const clickHandlerRef = useRef(null)

  // Calculate menu position based on available space
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect()
      const viewportHeight = window.innerHeight
      const viewportWidth = window.innerWidth
      const spaceBelow = viewportHeight - buttonRect.bottom
      const spaceAbove = buttonRect.top
      const spaceRight = viewportWidth - buttonRect.right
      const menuHeight = 200 // Approximate menu height
      const menuWidth = 192 // w-48 = 192px
      
      // Determine vertical position
      let vertical = 'bottom'
      let top = buttonRect.bottom + 8 // mt-2 = 8px
      if (spaceBelow < menuHeight && spaceAbove > spaceBelow) {
        vertical = 'top'
        top = buttonRect.top - menuHeight - 8 // mb-2 = 8px
      }
      
      // Determine horizontal position
      let horizontal = 'right'
      let left = buttonRect.right - menuWidth // right-0, align to right edge of button
      if (spaceRight < menuWidth) {
        horizontal = 'left'
        left = buttonRect.left // left-0, align to left edge of button
      }
      
      setMenuPosition({ top, left, vertical, horizontal })
    }
  }, [isOpen])

  // Close menu when clicking outside
  useEffect(() => {
    if (!isOpen) {
      // Clean up handler if menu is closed
      if (clickHandlerRef.current) {
        document.removeEventListener('mousedown', clickHandlerRef.current)
        clickHandlerRef.current = null
      }
      return
    }

    // Use setTimeout to ensure the menu is rendered before checking clicks
    // This prevents the menu from closing immediately when opened
    const timeoutId = setTimeout(() => {
      const handleClickOutside = (event) => {
        // Check if click is outside both the portal menu and the button
        if (
          portalMenuRef.current && 
          !portalMenuRef.current.contains(event.target) &&
          buttonRef.current &&
          !buttonRef.current.contains(event.target)
        ) {
          setIsOpen(false)
        }
      }

      // Store handler reference for cleanup
      clickHandlerRef.current = handleClickOutside
      document.addEventListener('mousedown', handleClickOutside)
    }, 0)

    return () => {
      clearTimeout(timeoutId)
      // Clean up handler on unmount or when isOpen changes
      if (clickHandlerRef.current) {
        document.removeEventListener('mousedown', clickHandlerRef.current)
        clickHandlerRef.current = null
      }
    }
  }, [isOpen])

  // Filter out disabled actions
  const enabledActions = actions.filter(action => !action.disabled)

  if (enabledActions.length === 0) {
    return null
  }

  const handleActionClick = (action) => {
    if (action.onClick) {
      action.onClick()
    }
    setIsOpen(false)
  }

  return (
    <div className="relative" ref={menuRef} style={{ overflow: 'visible', zIndex: 1 }}>
      <button
        ref={buttonRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation() // Prevent event bubbling
          setIsOpen(!isOpen)
        }}
        className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
          />
        </svg>
      </button>

      {isOpen && createPortal(
        <div 
          ref={portalMenuRef}
          className="fixed w-48 rounded-lg shadow-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          style={{ 
            position: 'fixed',
            top: `${menuPosition.top}px`,
            left: `${menuPosition.left}px`,
            zIndex: 99999
          }}
          onClick={(e) => e.stopPropagation()} // Prevent clicks inside menu from closing it
        >
          <div className="py-1">
            {enabledActions.map((action, index) => {
              const baseClassName = `flex items-center gap-2 w-full px-4 py-2 text-sm ${
                action.className || 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`

              if (action.to) {
                return (
                  <Link
                    key={index}
                    to={action.to}
                    className={baseClassName}
                    onClick={() => setIsOpen(false)}
                  >
                    {action.icon && <span className="w-4 h-4">{action.icon}</span>}
                    <span>{action.label}</span>
                  </Link>
                )
              }

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleActionClick(action)}
                  className={baseClassName}
                  disabled={action.disabled}
                >
                  {action.icon && <span className="w-4 h-4">{action.icon}</span>}
                  <span>{action.label}</span>
                </button>
              )
            })}
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}

