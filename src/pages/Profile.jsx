import { useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'
import { useMed } from '../context/MedContext'
import { useNavigate, Navigate } from 'react-router-dom'
import { User, Activity, CheckCircle2, AlertCircle } from 'lucide-react'

export default function Profile() {
  const navigate = useNavigate()
  const { user, profile, fetchProfile } = useMed()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [formData, setFormData] = useState({
    full_name: '',
    age: '',
    gender: '',
    chronic_conditions: ''
  })

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        age: profile.age || '',
        gender: profile.gender || '',
        chronic_conditions: profile.chronic_conditions?.join(', ') || ''
      })
    }
  }, [profile])

  // Protect route
  if (!user) {
    return <Navigate to="/auth" replace />
  }

  const isProfileComplete = formData.age && formData.gender && formData.chronic_conditions;

  const handleSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      const conditionsArray = formData.chronic_conditions
        .split(',')
        .map(c => c.trim())
        .filter(c => c.length > 0)

      const updates = {
        id: user.id,
        full_name: formData.full_name,
        age: formData.age ? parseInt(formData.age, 10) : null,
        gender: formData.gender,
        chronic_conditions: conditionsArray,
      }

      const { error } = await supabase.from('profiles').upsert(updates)
      if (error) throw error

      setMessage('Profile updated successfully!')
      fetchProfile(user.id) // Refresh local state
    } catch (error) {
      setMessage(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="animate-fade-in" style={{ padding: '40px 20px', maxWidth: 600, margin: '0 auto' }}>
      <div className="section-header" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
        <div className="badge badge--teal" style={{ marginBottom: 12 }}>
          <User size={12} /> Account
        </div>
        <h1>Your <span className="gradient-text">Profile</span></h1>
        <p>This medical profile automatically informs the AI during triage and prescription analysis.</p>
      </div>

      <div className="glass-card" style={{ padding: '32px' }}>
        {!isProfileComplete && (
          <div style={{ marginBottom: 24, padding: 16, backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--accent-amber)', borderRadius: 8, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <AlertCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <h4 style={{ margin: '0 0 4px 0' }}>Profile Incomplete</h4>
              <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.9 }}>
                Please fill out your Age, Gender, and Chronic Conditions. The AI requires this to accurately cross-check dangerous drug interactions.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ fontSize: '0.85rem', opacity: 0.8, marginBottom: 6, display: 'block' }}>Full Name</label>
            <input
              className="input-field"
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              style={{ width: '100%', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '0.85rem', opacity: 0.8, marginBottom: 6, display: 'block' }}>Age</label>
              <input
                className="input-field"
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '0.85rem', opacity: 0.8, marginBottom: 6, display: 'block' }}>Gender</label>
              <select
                className="input-field"
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                style={{ width: '100%', boxSizing: 'border-box' }}
              >
                <option value="">Select...</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', opacity: 0.8, marginBottom: 6, display: 'block' }}>Chronic Conditions (comma separated)</label>
            <input
              className="input-field"
              type="text"
              placeholder="e.g. Hypertension, Asthma"
              value={formData.chronic_conditions}
              onChange={(e) => setFormData({ ...formData, chronic_conditions: e.target.value })}
              style={{ width: '100%', boxSizing: 'border-box' }}
            />
            <span style={{ fontSize: '0.75rem', opacity: 0.5 }}>This helps the AI identify dangerous drug-disease interactions.</span>
          </div>

          {message && (
            <div style={{ padding: '10px', borderRadius: '4px', backgroundColor: message.includes('Error') ? 'rgba(255,107,107,0.1)' : 'rgba(32,201,151,0.1)', color: message.includes('Error') ? 'var(--accent-coral)' : 'var(--accent-teal)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              {!message.includes('Error') && <CheckCircle2 size={16} />}
              {message}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: 16 }}>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={loading}
            >
              {loading ? <Activity size={18} className="spin" /> : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
