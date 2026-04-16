import { useState, useEffect } from 'react'
import { useMed } from '../context/MedContext'
import { supabase } from '../services/supabaseClient'
import { generateRecoveryTimeline } from '../services/aiService'
import {
  TrendingUp,
  Loader2,
  CheckCircle2,
  Clock,
  Flame,
  AlertTriangle,
  Calendar,
  Sparkles,
  Heart,
  Activity,
  Trophy,
  XCircle,
  Zap,
  Timer,
} from 'lucide-react'
import './Recovery.css'



function getStatusColor(status) {
  switch (status) {
    case 'start': return 'blue'
    case 'early': return 'blue'
    case 'progress': return 'teal'
    case 'milestone': return 'green'
    case 'complete': return 'green'
    case 'followup': return 'purple'
    default: return 'teal'
  }
}

export default function Recovery() {
  const { user, prescriptionData, triageData, medications } = useMed()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [checkedDays, setCheckedDays] = useState(new Set())
  
  const [history, setHistory] = useState([])
  const [fetchingHistory, setFetchingHistory] = useState(true)
  const [selectedIds, setSelectedIds] = useState(new Set())

  useEffect(() => {
    if (user) {
      fetchHistory()
    } else {
      setFetchingHistory(false)
    }
  }, [user])

  const fetchHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('prescription_history')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (!error && data) {
        setHistory(data)
        const activeDiagnosis = prescriptionData?.diagnosis || triageData?.differentials?.[0]?.condition;
        if (activeDiagnosis && data.length > 0) {
          const latest = data[0];
          setSelectedIds(new Set([latest.id]))
        }
      }
    } catch (e) {
      console.error(e)
    } finally {
      setFetchingHistory(false)
    }
  }

  const toggleSelection = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const hasContext = selectedIds.size > 0;

  const generate = async () => {
    if (!hasContext) return;
    
    setLoading(true)
    setErrorMsg('')
    try {
      let combinedMedications = []
      let combinedDiagnoses = []
      let combinedDurations = []

      selectedIds.forEach(id => {
        const item = history.find(h => h.id === id)
        if (item && item.extracted_json) {
          const data = item.extracted_json
          
          if (data.diagnosis) {
             const diagStr = data.layman_term ? `${data.diagnosis} (${data.layman_term})` : data.diagnosis;
             if (!combinedDiagnoses.includes(diagStr)) combinedDiagnoses.push(diagStr)
          }

          if (data.medications && Array.isArray(data.medications)) {
             data.medications.forEach(m => {
               if (m.name && !combinedMedications.includes(m.name)) {
                 combinedMedications.push(m.name)
               }
               if (m.duration && !combinedDurations.includes(m.duration)) {
                 combinedDurations.push(m.duration)
               }
             })
          }
        }
      })

      const finalDiagnoses = combinedDiagnoses.join(' AND ') || 'Unknown Condition'
      const duration = combinedDurations.length > 0 ? combinedDurations.join(', ') : '7-14 days'
      
      const timeline = await generateRecoveryTimeline(finalDiagnoses, combinedMedications, duration)
      setResult(timeline)
    } catch (error) {
      console.error('Recovery timeline generation failed:', error)
      setErrorMsg('Failed to generate recovery projection. Please ensure your AI configuration is correct.')
    } finally {
      setLoading(false)
    }
  }

  const toggleDay = (day) => {
    setCheckedDays((prev) => {
      const next = new Set(prev)
      if (next.has(day)) {
        next.delete(day)
      } else {
        next.add(day)
      }
      return next
    })
  }

  return (
    <div className="recovery-page animate-fade-in" id="recovery-page">
      {/* Header */}
      <div className="section-header">
        <div className="badge badge--purple" style={{ marginBottom: 12 }}>
          <TrendingUp size={12} /> The Motivation
        </div>
        <h1>Proactive Health <span className="gradient-text">Projection</span></h1>
        <p>Visualize your recovery timeline with day-by-day milestones. Track adherence and stay motivated to complete your treatment.</p>
      </div>

      {!result ? (
        <div className="recovery__start animate-fade-in-up">
          <div className="recovery__start-card glass-card">
            <div className="recovery__start-icon">
              <TrendingUp size={40} />
            </div>
            
            <h3>Generate Your Recovery Timeline</h3>
            <p>Select past conditions from your medical archive below to build a dynamic day-by-day projection of your combined recovery process.</p>
            
            <div className="recovery__start-meds" style={{ margin: '20px 0', textAlign: 'left' }}>
              <h4 style={{ marginBottom: 12 }}>Select Conditions to Target:</h4>
              {fetchingHistory ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.7 }}><Loader2 size={16} className="spin" /> Loading archive...</div>
              ) : history.length === 0 ? (
                <div style={{ padding: 16, backgroundColor: 'rgba(255,107,107,0.1)', color: 'var(--accent-coral)', borderRadius: 8, marginTop: 8 }}>
                  <strong>Action Required:</strong> You have no saved prescriptions. Please go to the <b>Prescription Decoder</b> to scan a prescription first.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: '300px', overflowY: 'auto', paddingRight: '8px' }}>
                  {history.map((item) => {
                    const data = item.extracted_json || {};
                    const dateStr = new Date(item.created_at).toLocaleDateString();
                    const isSelected = selectedIds.has(item.id);
                    const displayName = data.layman_term ? `${data.diagnosis || 'Unknown'} (${data.layman_term})` : (data.diagnosis || 'Unknown Condition');
                    
                    return (
                      <div 
                        key={item.id} 
                        onClick={() => toggleSelection(item.id)}
                        style={{
                          padding: '12px 16px',
                          background: isSelected ? 'rgba(0, 240, 255, 0.1)' : 'rgba(0,0,0,0.2)',
                          border: `1px solid ${isSelected ? 'var(--accent-teal)' : 'rgba(255,255,255,0.1)'}`,
                          borderRadius: 8,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <div style={{
                          width: 20, height: 20, borderRadius: 4, 
                          border: `2px solid ${isSelected ? 'var(--accent-teal)' : 'rgba(255,255,255,0.5)'}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: isSelected ? 'var(--accent-teal)' : 'transparent'
                        }}>
                          {isSelected && <CheckCircle2 size={14} color="#000" />}
                        </div>
                        <div style={{ flex: 1 }}>
                          <strong style={{ display: 'block', fontSize: '0.95rem' }}>{displayName}</strong>
                          <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>{dateStr} • {data.medications?.length || 0} meds</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
            
            <button 
              className="btn btn--primary btn--lg" 
              onClick={generate} 
              disabled={loading || !hasContext || history.length === 0} 
              id="generate-timeline-btn"
            >
              {loading ? <><Loader2 size={18} className="prescription__spinner" /> Projecting...</> : <><Sparkles size={18} /> Project Recovery</>}
            </button>

            {errorMsg && (
              <div style={{ marginTop: 16, padding: 12, backgroundColor: 'rgba(255, 107, 107, 0.1)', color: 'var(--accent-coral)', borderRadius: 8, fontSize: '0.85rem' }}>
                <strong>Error:</strong> {errorMsg}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="recovery__results animate-fade-in-up">
          {/* Disclaimer */}
          <div className="nutri__disclaimer">
            <AlertTriangle size={16} />
            <p>{result.disclaimer}</p>
          </div>

          {/* Overview card */}
          <div className="recovery__overview glass-card">
            <div className="recovery__overview-grid">
              <div className="recovery__overview-item">
                <Heart size={20} />
                <span className="recovery__overview-label">Condition</span>
                <span className="recovery__overview-value">{result.condition}</span>
              </div>
              <div className="recovery__overview-item">
                <Timer size={20} />
                <span className="recovery__overview-label">Duration</span>
                <span className="recovery__overview-value">{result.treatment_duration}</span>
              </div>
              <div className="recovery__overview-item">
                <Trophy size={20} />
                <span className="recovery__overview-label">Prognosis</span>
                <span className="recovery__overview-value" style={{ color: 'var(--accent-green)' }}>{result.overall_prognosis}</span>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <section className="recovery__section">
            <h2><Calendar size={20} /> Recovery Timeline</h2>
            <p className="nutri__section-desc">Track your progress day by day. Check off completed milestones.</p>

            <div className="recovery__timeline">
              {result.timeline.map((item, i) => {
                const color = getStatusColor(item.status)
                const isChecked = checkedDays.has(item.day)
                return (
                  <div key={i} className={`recovery__tl-item recovery__tl-item--${color} ${isChecked ? 'checked' : ''}`}>
                    {/* Timeline line */}
                    <div className="recovery__tl-rail">
                      <button
                        className={`recovery__tl-dot recovery__tl-dot--${color} ${isChecked ? 'checked' : ''}`}
                        onClick={() => toggleDay(item.day)}
                        title={isChecked ? 'Mark as incomplete' : 'Mark as complete'}
                      >
                        {isChecked ? <CheckCircle2 size={18} /> : <div className="recovery__tl-dot-inner" />}
                      </button>
                      {i < result.timeline.length - 1 && (
                        <div className={`recovery__tl-line ${isChecked ? 'checked' : ''}`} />
                      )}
                    </div>

                    {/* Content */}
                    <div className="recovery__tl-content glass-card">
                      <div className="recovery__tl-header">
                        <span className={`badge badge--${color}`}>{item.day}</span>
                        <h4>{item.title}</h4>
                      </div>
                      <p className="recovery__tl-desc">{item.description}</p>

                      {/* Energy bar */}
                      <div className="recovery__energy">
                        <span className="recovery__energy-label">
                          <Zap size={14} /> Energy Level
                        </span>
                        <div className="recovery__energy-bar">
                          <div
                            className="recovery__energy-fill"
                            style={{
                              width: `${item.energy_level}%`,
                              background: item.energy_level >= 80
                                ? 'var(--gradient-health)'
                                : item.energy_level >= 50
                                  ? 'var(--gradient-primary)'
                                  : 'var(--gradient-warm)'
                            }}
                          />
                        </div>
                        <span className="recovery__energy-value">{item.energy_level}%</span>
                      </div>

                      <div className="recovery__tl-details">
                        <div className="recovery__tl-detail">
                          <Activity size={14} />
                          <span><strong>Expected:</strong> {item.symptoms_expected}</span>
                        </div>
                        <div className="recovery__tl-detail">
                          <Clock size={14} />
                          <span><strong>Medication:</strong> {item.medication_note}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Adherence impact */}
          <section className="recovery__section">
            <h2><Flame size={20} /> Adherence Impact</h2>
            <p className="nutri__section-desc">Why completing your full course matters</p>

            <div className="recovery__adherence stagger-children">
              {Object.entries(result.adherence_impact).map(([key, item]) => (
                <div key={key} className={`recovery__adherence-card glass-card recovery__adherence-card--${key}`}>
                  <div className="recovery__adherence-icon">{item.icon}</div>
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
          </section>



          {/* Reset */}
          <button className="btn btn--secondary" onClick={() => { setResult(null); setCheckedDays(new Set()) }} id="reset-recovery-btn">
            Generate New Projection
          </button>
        </div>
      )}
    </div>
  )
}
