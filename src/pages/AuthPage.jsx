import { useState } from 'react'
import { supabase } from '../services/supabaseClient'
import { useNavigate, Navigate } from 'react-router-dom'
import { useMed } from '../context/MedContext'
import { Mail, Lock, ShieldCheck, Activity, ArrowLeft } from 'lucide-react'

export default function AuthPage() {
  const navigate = useNavigate()
  const { user } = useMed()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [message, setMessage] = useState('')

  // If already logged in, redirect to profile
  if (user) {
    return <Navigate to="/profile" replace />
  }

  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        })
        if (error) throw error
        setMessage('Registration successful! Please check your email or log in.')
        setIsSignUp(false)
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) {
          if (error.message.includes('Email not confirmed')) {
            throw new Error('Please check your email to confirm your account (or disable "Confirm email" in Supabase Auth settings).')
          }
          throw error
        }
        navigate('/profile')
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page animate-fade-in" style={{ padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '100vh' }}>
      <button 
        onClick={() => navigate('/')} 
        className="btn btn--ghost" 
        style={{ alignSelf: 'flex-start', margin: '0 0 40px 20px', color: 'var(--text-muted)' }}
      >
        <ArrowLeft size={18} /> Back to Home
      </button>

      <div className="glass-card" style={{ maxWidth: 400, width: '100%', padding: '32px' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <ShieldCheck size={40} style={{ color: 'var(--accent-teal)' }} />
          <h2 style={{ marginTop: 12 }}>{isSignUp ? 'Create an Account' : 'Welcome Back'}</h2>
          <p style={{ opacity: 0.7, fontSize: '0.9rem' }}>
            {isSignUp ? 'Sign up to safely store your medical profile and prescription history.' : 'Log in to securely access your prescription history.'}
          </p>
        </div>

        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '16px', opacity: loading ? 0.5 : 1, pointerEvents: loading ? 'none' : 'all' }}>
          <div>
            <label style={{ fontSize: '0.85rem', opacity: 0.8, marginBottom: 6, display: 'block' }}>Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: 12, top: 12, opacity: 0.5 }} />
              <input
                className="input-field"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ paddingLeft: 40, width: '100%', boxSizing: 'border-box' }}
              />
            </div>
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', opacity: 0.8, marginBottom: 6, display: 'block' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 12, top: 12, opacity: 0.5 }} />
              <input
                className="input-field"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingLeft: 40, width: '100%', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn--primary"
            style={{ width: '100%', marginTop: 8, justifyContent: 'center' }}
            disabled={loading}
          >
            {loading ? <Activity size={18} className="spin" /> : isSignUp ? 'Sign Up' : 'Log In'}
          </button>
        </form>

        {message && (
          <div style={{ marginTop: 16, padding: '10px', borderRadius: '4px', backgroundColor: message.includes('Error') ? 'rgba(255,107,107,0.1)' : 'rgba(32,201,151,0.1)', color: message.includes('Error') ? 'var(--accent-coral)' : 'var(--accent-teal)', fontSize: '0.85rem', textAlign: 'center' }}>
            {message}
          </div>
        )}

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <button
            className="btn btn--ghost"
            style={{ fontSize: '0.85rem' }}
            onClick={() => { setIsSignUp(!isSignUp); setMessage('') }}
          >
            {isSignUp ? 'Already have an account? Log In' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>
    </div>
  )
}
