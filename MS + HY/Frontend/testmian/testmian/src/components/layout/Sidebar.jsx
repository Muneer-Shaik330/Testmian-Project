import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext.jsx'
import {
  Home, 
  UserPlus,
  ClipboardList, 
  Send, 
  BarChart3, 
  Info,
  User,
  Settings,
  BarChart2,
  FileText,
  Folder,
  HelpCircle,
  Key
} from 'lucide-react'

const NavItem = ({ to, label, icon: Icon }) => {
  const { pathname } = useLocation()
  const active = pathname === to
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
        active 
          ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300' 
          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700'
      }`}
    >
      <Icon size={18} className={active ? 'text-primary-700 dark:text-primary-300' : 'text-gray-500'} />
      <span>{label}</span>
    </Link>
  )
}

const SectionTitle = ({ children }) => (
  <div className="mt-3 px-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500 first:mt-0">
    {children}
  </div>
)

const superLinks = [
  { to: '/superadmin/dashboard', label: 'SuperAdmin Dashboard', icon: Home },
  { to: '/superadmin/password-reset-request', label: 'Password Reset Request', icon: Key }
]

const adminLinks = [
  { to: '/admin/dashboard', label: 'Admin Dashboard', icon: Home },
  { to: '/admin/quizzes', label: 'Quizzes', icon: ClipboardList },
  { to: '/admin/categories', label: 'Categories', icon: Folder },
  { to: '/admin/questions', label: 'Question Bank', icon: FileText },
  { to: '/admin/assign-quiz', label: 'Assign Quiz', icon: Send },
  { to: '/admin/quiz-analytics', label: 'Quiz Analytics', icon: BarChart3 },
  { to: '/help', label: 'Help', icon: Info }
]

export default function Sidebar() {
  const { user } = useAuth()
  // Make role comparison case-insensitive to handle 'SUPERADMIN' vs 'superadmin'
  const isSuper = user?.role?.toLowerCase() === 'superadmin'

  return (
    <aside className="rounded-card p-3 sticky top-24 bg-[#F1F5F7] dark:bg-[#1E293B]">
      <div className="mb-2 px-2 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Navigation</div>
      <nav className="space-y-1.5">
        <NavItem to={`/${user?.role}/profile`} label="Profile" icon={User} />
        {isSuper && (
          <>
            <SectionTitle>SuperAdmin</SectionTitle>
            {superLinks.map((link) => (
              <NavItem key={link.to} to={link.to} label={link.label} icon={link.icon} />
            ))}
            <SectionTitle>Admin Area</SectionTitle>
          </>
        )}
        {adminLinks.map((link) => (
          <NavItem key={link.to} to={link.to} label={link.label} icon={link.icon} />
        ))}
      </nav>
    </aside>
  )
}