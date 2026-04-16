import { Routes, Route } from 'react-router-dom'
import { MedProvider } from './context/MedContext'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Prescription from './pages/Prescription'
import Triage from './pages/Triage'
import Interactions from './pages/Interactions'
import NutriPlan from './pages/NutriPlan'
import Recovery from './pages/Recovery'
import AuthPage from './pages/AuthPage'
import Profile from './pages/Profile'
import History from './pages/History'
import { Navigate } from 'react-router-dom'
import { useMed } from './context/MedContext'

function ProtectedRoute({ children }) {
  const { user, authLoading } = useMed()
  
  if (authLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-dark)' }}><div className="spin" style={{ width: 32, height: 32, border: '3px solid transparent', borderTopColor: 'var(--accent-teal)', borderRadius: '50%' }} /></div>
  }
  
  if (!user) {
    return <Navigate to="/auth" replace />
  }

  return children
}

function PublicLanding() {
  const { user, authLoading } = useMed()
  
  if (authLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-dark)' }}><div className="spin" style={{ width: 32, height: 32, border: '3px solid transparent', borderTopColor: 'var(--accent-teal)', borderRadius: '50%' }} /></div>
  }

  if (user) {
    return <Navigate to="/prescription" replace />
  }

  return <Landing />
}

export default function App() {
  return (
    <MedProvider>
      <Routes>
        <Route path="/" element={<PublicLanding />} />
        <Route path="/auth" element={<AuthPage />} />
        
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/prescription" element={<Prescription />} />
          <Route path="/triage" element={<Triage />} />
          <Route path="/interactions" element={<Interactions />} />
          <Route path="/nutrition" element={<NutriPlan />} />
          <Route path="/recovery" element={<Recovery />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/history" element={<History />} />
        </Route>
      </Routes>
    </MedProvider>
  )
}
