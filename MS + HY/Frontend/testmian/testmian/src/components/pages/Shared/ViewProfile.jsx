import React, { useState, useEffect } from 'react'
import { useAuth } from '../../../contexts/AuthContext.jsx'
import Card from '../../layout/Card.jsx'
import Toast from '../../common/Toast.jsx'
import { updateCandidateName } from '../../../api/authService.js'
import { Edit2, Save, X } from 'lucide-react'
import { toast } from 'react-toastify'

export default function ViewProfile() {
  const { user } = useAuth()
  const [name, setName] = useState(user?.name || user?.fullName || '')
  const [editingName, setEditingName] = useState(false)
  const [editedName, setEditedName] = useState(user?.name || user?.fullName || '')
  const [saving, setSaving] = useState(false)
  const [toastMessage, setToastMessage] = useState(null)

  // Update local state when user changes
  useEffect(() => {
    const currentName = user?.name || user?.fullName || ''
    setName(currentName)
    setEditedName(currentName)
  }, [user])

  // Check if user can edit (admin or superadmin) - case insensitive
  const userRole = user?.role?.toLowerCase() || ''
  const canEdit = userRole === 'admin' || userRole === 'superadmin' || userRole === 'super_admin'

  // Handle edit name
  const handleEditName = () => {
    setEditingName(true)
    setEditedName(name)
  }

  // Handle cancel edit
  const handleCancelEdit = () => {
    setEditingName(false)
    setEditedName(name)
  }

  // Handle save name
  const handleSaveName = async () => {
    if (!editedName.trim()) {
      toast.error('Full name cannot be empty')
      return
    }

    if (editedName.trim() === name) {
      setEditingName(false)
      return
    }

    setSaving(true)
    try {
      const userId = user?.id || user?.userId
      if (!userId) {
        throw new Error('User ID not found')
      }

      const response = await updateCandidateName({
        candidateId: userId,
        fullName: editedName.trim()
      })

      if (response.success) {
        setName(editedName.trim())
        setEditingName(false)
        
        // Update localStorage if user data is stored there
        try {
          const storedSessionData = localStorage.getItem('session_data')
          if (storedSessionData) {
            const sessionData = JSON.parse(storedSessionData)
            sessionData.fullName = editedName.trim()
            localStorage.setItem('session_data', JSON.stringify(sessionData))
          }
        } catch (e) {
          console.warn('Failed to update localStorage:', e)
        }
        
        toast.success('Name updated successfully')
      }
    } catch (error) {
      console.error('Failed to update name:', error)
      toast.error(error.message || 'Failed to update name. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'
  }

  const getRoleColor = (role) => {
    switch (role) {
      case 'superadmin':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
      case 'admin':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {toastMessage && (
        <div className="mb-4">
          <Toast message={toastMessage.message} type={toastMessage.type} />
        </div>
      )}
      
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Profile</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">View your account information</p>
      </div>
      
      <Card className="p-6 md:p-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Profile Picture Section */}
          <div className="flex flex-col items-center md:w-1/3">
            <div className="relative">
              <div className="h-32 w-32 rounded-full bg-gradient-to-br from-primary-500 to-blue-600 flex items-center justify-center text-white text-4xl shadow-lg">
                {getInitials(name)}
              </div>
              <div className="absolute bottom-2 right-2 h-6 w-6 rounded-full bg-green-500 border-2 border-white dark:border-slate-800"></div>
            </div>
            <div className="mt-4 text-center">
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">{name}</h2>
              <p className="text-slate-600 dark:text-slate-400 capitalize">{user?.role || 'User'}</p>
            </div>
          </div>
          
          {/* Profile Details Section */}
          <div className="flex-1 md:w-2/3">
            <div className="space-y-6">
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                <div className="bg-slate-50 dark:bg-slate-800/50 px-4 py-3">
                  <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">Personal Information</h3>
                </div>
                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700/50">
                    <span className="text-slate-600 dark:text-slate-400">Full Name</span>
                    {editingName ? (
                      <div className="flex items-center gap-2 flex-1 justify-end">
                        <input
                          type="text"
                          value={editedName}
                          onChange={(e) => setEditedName(e.target.value)}
                          className="flex-1 max-w-xs px-3 py-1.5 text-sm rounded-md border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                          disabled={saving}
                          autoFocus
                        />
                        <button
                          onClick={handleSaveName}
                          disabled={saving}
                          className="p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-md transition-colors disabled:opacity-50"
                          title="Save"
                        >
                          <Save className="w-4 h-4" />
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          disabled={saving}
                          className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors disabled:opacity-50"
                          title="Cancel"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-800 dark:text-slate-200">{name}</span>
                        {canEdit && (
                          <button
                            onClick={handleEditName}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 rounded-md transition-colors"
                            title="Edit name"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-slate-600 dark:text-slate-400">Email Address</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">{user?.email || 'N/A'}</span>
                  </div>
                </div>
              </div>
              
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                <div className="bg-slate-50 dark:bg-slate-800/50 px-4 py-3">
                  <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">Account Information</h3>
                </div>
                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Role</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getRoleColor(user?.role)}`}>
                      {user?.role?.replace('superadmin', 'Super Admin') || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                <div className="bg-slate-50 dark:bg-slate-800/50 px-4 py-3">
                  <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">Account Status</h3>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Status</span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                      Active
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}