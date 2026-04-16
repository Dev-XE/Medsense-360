import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useState } from 'react'
import {
  ScanEye,
  Stethoscope,
  ShieldAlert,
  Salad,
  TrendingUp,
  Home,
  ChevronLeft,
  ChevronRight,
  Activity,
  AlertTriangle,
  User,
  History,
  LogIn,
  LogOut
} from 'lucide-react'
import { useMed } from '../context/MedContext'
import { supabase } from '../services/supabaseClient'
import { useNavigate } from 'react-router-dom'
import './Layout.css'

const NAV_ITEMS = [
  { path: '/', icon: Home, label: 'Home', end: true },
  { path: '/prescription', icon: ScanEye, label: 'Prescription', desc: 'OCR Decoder' },
  { path: '/triage', icon: Stethoscope, label: 'Triage', desc: 'Differential Dx' },
  { path: '/interactions', icon: ShieldAlert, label: 'Interactions', desc: 'Safety Guard' },
  { path: '/nutrition', icon: Salad, label: 'Nutri-Plan', desc: 'Recovery Diet' },
  { path: '/recovery', icon: TrendingUp, label: 'Recovery', desc: 'Health Timeline' },
]

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useMed()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  const dynamicNavItems = [
    ...NAV_ITEMS,
    user ? { path: '/history', icon: History, label: 'History', desc: 'Past Prescriptions' } : null,
    user ? { path: '/profile', icon: User, label: 'Profile', desc: 'Medical Bio' } : null,
    !user ? { path: '/auth', icon: LogIn, label: 'Log In', desc: 'Secure Access' } : null,
  ].filter(Boolean)

  return (
    <div className={`layout ${collapsed ? 'layout--collapsed' : ''}`}>
      {/* Sidebar */}
      <aside className="sidebar" id="main-sidebar">
        <div className="sidebar__header">
          <NavLink to="/" className="sidebar__logo">
            <div className="sidebar__logo-icon">
              <Activity size={22} />
            </div>
            {!collapsed && <span className="sidebar__logo-text">MedSense <span className="gradient-text">360</span></span>}
          </NavLink>
          <button
            className="sidebar__toggle"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            id="sidebar-toggle-btn"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        <nav className="sidebar__nav">
          {dynamicNavItems.map(({ path, icon: Icon, label, desc, end }) => (
            <NavLink
              key={path}
              to={path}
              end={end}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
              id={`nav-${label.toLowerCase().replace(/[^a-z]/g, '')}`}
            >
              <div className="sidebar__link-icon">
                <Icon size={20} />
              </div>
              {!collapsed && (
                <div className="sidebar__link-text">
                  <span className="sidebar__link-label">{label}</span>
                  {desc && <span className="sidebar__link-desc">{desc}</span>}
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        {!collapsed && (
          <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="sidebar__disclaimer">
              <AlertTriangle size={14} />
              <p>For informational purposes only. Not a substitute for professional medical advice.</p>
            </div>
            
            {user && (
              <div style={{ padding: '12px 16px', background: 'rgba(0,0,0,0.2)', borderRadius: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', opacity: 0.8 }}>
                  <User size={14} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</span>
                </div>
                <button 
                  onClick={handleSignOut}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-coral)', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer', padding: 0 }}
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="layout__main">
        <Outlet />
      </main>
    </div>
  )
}
