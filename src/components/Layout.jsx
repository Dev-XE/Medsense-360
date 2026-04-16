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
} from 'lucide-react'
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
          {NAV_ITEMS.map(({ path, icon: Icon, label, desc, end }) => (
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
          <div className="sidebar__disclaimer">
            <AlertTriangle size={14} />
            <p>For informational purposes only. Not a substitute for professional medical advice.</p>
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
