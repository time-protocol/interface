import { Navigate } from 'react-router-dom'
import { CreateLock } from '../components/CreateLock'
import { MyLocks } from '../components/MyLocks'
import { Dashboard } from '../components/Dashboard'
import { RequireWallet } from '../components/RequireWallet'

export interface NavItem {
  path: string
  label: string
  icon: React.ReactNode
}

/** Sidebar navigation entries — single source of truth for nav + routes. */
export const navItems: NavItem[] = [
  {
    path: '/dashboard',
    label: 'Dashboard',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 22h20L12 2z" />
      </svg>
    ),
  },
  {
    path: '/create',
    label: 'Create Lock',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="16" />
        <line x1="8" y1="12" x2="16" y2="12" />
      </svg>
    ),
  },
  {
    path: '/locks',
    label: 'My Locks',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
]

/** Route definitions used by createBrowserRouter. */
export const routeChildren = [
  { index: true, element: <Navigate to="/dashboard" replace /> },
  // Public routes
  { path: 'dashboard', element: <Dashboard /> },
  // Protected routes — require wallet connection
  {
    element: <RequireWallet />,
    children: [
      { path: 'create', element: <CreateLock /> },
      { path: 'locks', element: <MyLocks /> },
    ],
  },
]
