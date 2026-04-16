import { useState } from 'react'
import { useMed } from '../context/MedContext'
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

const MOCK_RECOVERY = {
  disclaimer: 'This recovery projection is AI-generated based on typical treatment responses. Individual outcomes vary. Follow your doctor\'s specific instructions.',
  condition: 'Acute Upper Respiratory Tract Infection',
  treatment_duration: '7-10 days',
  overall_prognosis: 'Excellent — Full recovery expected with medication adherence',
  timeline: [
    {
      day: 'Day 1',
      title: 'Treatment Begins',
      status: 'start',
      description: 'Antibiotics and supportive medications initiated. Body begins processing the drugs.',
      symptoms_expected: 'Fever may persist, fatigue and body aches continue.',
      medication_note: 'Critical to take full doses on schedule. Amoxicillin starts fighting bacterial component.',
      energy_level: 25,
    },
    {
      day: 'Day 2',
      title: 'Initial Response',
      status: 'early',
      description: 'Antibiotic levels building in bloodstream. Omeprazole providing gastric protection.',
      symptoms_expected: 'Slight improvement in sore throat. Fever may begin intermittent pattern.',
      medication_note: 'Probiotics are important now to support gut health during antibiotic therapy.',
      energy_level: 30,
    },
    {
      day: 'Day 3',
      title: 'Inflammation Reduction',
      status: 'progress',
      description: 'Noticeable reduction in throat inflammation and nasal congestion. Body\'s immune response now supported by antibiotics.',
      symptoms_expected: 'Fever reducing, cough may still persist but less frequent. Improved appetite.',
      medication_note: 'Continue all medications. Do NOT stop antibiotics even if feeling better.',
      energy_level: 45,
    },
    {
      day: 'Day 5',
      title: 'Significant Improvement',
      status: 'progress',
      description: 'Most acute symptoms significantly improved. Energy levels noticeably higher.',
      symptoms_expected: 'Fever resolved, mild residual cough, improved energy and appetite.',
      medication_note: 'Ambrodil course completes. Continue Amoxicillin for 2 more days. Cetirizine course completes.',
      energy_level: 65,
    },
    {
      day: 'Day 7',
      title: 'Antibiotic Course Complete',
      status: 'milestone',
      description: 'Full antibiotic course completed. Bacterial infection should be fully addressed.',
      symptoms_expected: 'Minimal to no symptoms. May have mild post-nasal drip for a few more days.',
      medication_note: 'Last day of Amoxicillin. Complete ALL remaining doses. Omeprazole continues for 3 more days.',
      energy_level: 80,
    },
    {
      day: 'Day 10',
      title: 'Full Recovery',
      status: 'complete',
      description: 'All medications completed. Body has fully recovered from the infection. Normal energy and function restored.',
      symptoms_expected: 'No symptoms. Full energy restored. Normal appetite and sleep patterns.',
      medication_note: 'Omeprazole course ends. No further medication needed unless symptoms recur.',
      energy_level: 95,
    },
    {
      day: 'Day 14',
      title: 'Follow-Up',
      status: 'followup',
      description: 'Scheduled follow-up window. If any symptoms persist or recur, consult your doctor.',
      symptoms_expected: 'Should be completely symptom-free. Immune system fully recovered.',
      medication_note: 'Continue probiotic foods for 1-2 weeks more to restore gut microbiome fully.',
      energy_level: 100,
    },
  ],
  adherence_impact: {
    on_track: {
      title: 'With Full Adherence',
      description: 'Complete the full course as prescribed. Expected full recovery in 7-10 days with minimal risk of recurrence.',
      icon: '✅',
    },
    missed_doses: {
      title: 'If Doses Are Missed',
      description: 'Missing antibiotic doses can lead to incomplete bacterial clearance, increasing the risk of treatment failure, prolonged illness, or antibiotic resistance.',
      icon: '⚠️',
    },
    stopped_early: {
      title: 'If Stopped Early',
      description: 'Stopping antibiotics early — even when feeling better — is the leading cause of antibiotic resistance. The infection may return in a more resistant form.',
      icon: '🚫',
    },
  },
}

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
  const { prescriptionData, triageData } = useMed()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [checkedDays, setCheckedDays] = useState(new Set())

  const generate = async () => {
    setLoading(true)
    try {
      const diagnosis = prescriptionData?.diagnosis || triageData?.differentials?.[0]?.condition || 'Acute Upper Respiratory Tract Infection'
      const medList = medications.length > 0 ? medications : ['Amoxicillin', 'Omeprazole', 'Cetirizine']
      const duration = prescriptionData?.medications?.[0]?.duration || '7-10 days'
      
      const timeline = await generateRecoveryTimeline(diagnosis, medList, duration)
      setResult(timeline)
    } catch (error) {
      console.error('Recovery timeline generation failed:', error)
      const errDump = error && typeof error === 'object' ? JSON.stringify(error, Object.getOwnPropertyNames(error)) : String(error)
      setErrorMsg(`[DEBUG API DUMP] ${errDump}`)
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
            <p>Based on your diagnosis and treatment plan, we'll project a personalized day-by-day recovery forecast.</p>
            {(prescriptionData || triageData) && (
              <div className="recovery__start-context">
                {prescriptionData?.diagnosis && (
                  <span className="badge badge--teal">📋 {prescriptionData.diagnosis}</span>
                )}
                {prescriptionData?.medications && (
                  <span className="badge badge--blue">💊 {prescriptionData.medications.length} medications</span>
                )}
              </div>
            )}
            <button className="btn btn--primary btn--lg" onClick={generate} disabled={loading} id="generate-timeline-btn">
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

          {/* Progress tracker */}
          <section className="recovery__section">
            <h2><CheckCircle2 size={20} /> Your Progress</h2>
            <div className="recovery__progress glass-card">
              <div className="recovery__progress-info">
                <span className="recovery__progress-count">
                  {checkedDays.size} / {result.timeline.length} milestones completed
                </span>
                <div className="progress-bar">
                  <div
                    className="progress-bar__fill"
                    style={{ width: `${(checkedDays.size / result.timeline.length) * 100}%` }}
                  />
                </div>
              </div>
              {checkedDays.size === result.timeline.length && (
                <div className="recovery__complete-msg animate-scale-in">
                  <Trophy size={24} />
                  <span>🎉 Full recovery achieved! Great job staying on track!</span>
                </div>
              )}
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
