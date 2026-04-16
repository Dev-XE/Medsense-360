import { useState } from 'react'
import { useMed } from '../context/MedContext'
import { performDifferentialTriage } from '../services/aiService'
import {
  Stethoscope,
  AlertTriangle,
  HelpCircle,
  X,
  Plus,
  Activity,
  ArrowRight,
  ThermometerSun,
  Brain,
  HeartPulse,
  User,
  ChevronDown,
  ChevronUp,
  Shield,
} from 'lucide-react'
import './Triage.css'

const COMMON_SYMPTOMS = [
  'Fever', 'Headache', 'Cough', 'Sore Throat', 'Fatigue', 'Body Aches',
  'Runny Nose', 'Nausea', 'Diarrhea', 'Chest Pain', 'Shortness of Breath',
  'Dizziness', 'Rash', 'Joint Pain', 'Loss of Appetite', 'Chills',
  'Vomiting', 'Abdominal Pain', 'Congestion', 'Sneezing',
]

const MOCK_TRIAGE = {
  risk_level: 'moderate',
  disclaimer: 'This is an AI-generated differential assessment and NOT a medical diagnosis. Please consult a healthcare professional.',
  differentials: [
    {
      condition: 'Acute Upper Respiratory Tract Infection (Common Cold)',
      probability: 72,
      reasoning: 'The combination of fever, cough, sore throat, and runny nose is highly suggestive of a viral URTI. This is the most common cause of these symptoms in the given age group.',
      severity: 'low',
    },
    {
      condition: 'Influenza (Flu)',
      probability: 48,
      reasoning: 'Fever with body aches, fatigue, and respiratory symptoms may indicate influenza, especially if onset was sudden. Seasonal patterns should be considered.',
      severity: 'moderate',
    },
    {
      condition: 'Bacterial Pharyngitis (Strep Throat)',
      probability: 25,
      reasoning: 'Sore throat with fever could suggest bacterial pharyngitis. However, the presence of cough and runny nose makes this less likely, as these are more common in viral infections.',
      severity: 'moderate',
    },
  ],
  follow_up_questions: [
    'How long have you been experiencing these symptoms? (Days)',
    'Is the fever continuous or intermittent? What is the highest recorded temperature?',
    'Do you have any difficulty swallowing or white patches on your tonsils?',
    'Have you been in contact with anyone who had similar symptoms recently?',
    'Do you have any known allergies or chronic conditions (e.g., asthma, diabetes)?',
  ],
  red_flags: [
    'Seek immediate care if: difficulty breathing, chest pain, confusion, or fever above 104°F (40°C)',
  ],
}

function getRiskColor(level) {
  if (level === 'low') return 'green'
  if (level === 'moderate') return 'amber'
  return 'coral'
}

function getRiskLabel(level) {
  if (level === 'low') return 'Low Risk — Monitor at Home'
  if (level === 'moderate') return 'Moderate — Consider Medical Visit'
  return 'High Risk — Seek Immediate Care'
}

export default function Triage() {
  const { setConditions, setTriageData, patientInfo, setPatientInfo } = useMed()
  const [selectedSymptoms, setSelectedSymptoms] = useState([])
  const [customSymptom, setCustomSymptom] = useState('')
  const [additionalInfo, setAdditionalInfo] = useState('')
  const [age, setAge] = useState(patientInfo.age || '')
  const [gender, setGender] = useState(patientInfo.gender || '')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [showAllSymptoms, setShowAllSymptoms] = useState(false)

  const toggleSymptom = (s) => {
    setSelectedSymptoms((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    )
  }

  const addCustomSymptom = () => {
    const trimmed = customSymptom.trim()
    if (trimmed && !selectedSymptoms.includes(trimmed)) {
      setSelectedSymptoms((prev) => [...prev, trimmed])
      setCustomSymptom('')
    }
  }

  const handleAnalyze = async () => {
    if (selectedSymptoms.length === 0) return
    setLoading(true)
    setErrorMsg('')
    try {
      const patientData = { age, gender }
      setPatientInfo(patientData)
      const triageResult = await performDifferentialTriage(
        selectedSymptoms,
        patientData,
        additionalInfo
      )
      setResult(triageResult)
      setConditions(triageResult.differentials.map(d => d.condition))
      setTriageData(triageResult)
    } catch (error) {
      console.error('Triage analysis failed:', error)
      const errDump = error && typeof error === 'object' ? JSON.stringify(error, Object.getOwnPropertyNames(error)) : String(error)
      setErrorMsg(`[DEBUG API DUMP] ${errDump}`)
    } finally {
      setLoading(false)
    }
  }

  const displayedSymptoms = showAllSymptoms ? COMMON_SYMPTOMS : COMMON_SYMPTOMS.slice(0, 12)

  return (
    <div className="triage-page animate-fade-in" id="triage-page">
      {/* Header */}
      <div className="section-header">
        <div className="badge badge--blue" style={{ marginBottom: 12 }}>
          <Stethoscope size={12} /> The Check-Up
        </div>
        <h1>Differential <span className="gradient-text">Triage</span></h1>
        <p>Describe your symptoms and receive an AI-generated differential diagnosis with risk assessment and follow-up questions.</p>
      </div>

      {!result ? (
        <div className="triage__input-section animate-fade-in-up">
          {/* Symptom selector */}
          <div className="triage__symptoms-section glass-card">
            <h3><ThermometerSun size={18} /> Select Symptoms</h3>
            <div className="triage__symptom-tags">
              {displayedSymptoms.map((s) => (
                <button
                  key={s}
                  className={`triage__symptom-tag ${selectedSymptoms.includes(s) ? 'selected' : ''}`}
                  onClick={() => toggleSymptom(s)}
                >
                  {s}
                  {selectedSymptoms.includes(s) && <X size={12} />}
                </button>
              ))}
            </div>
            <button
              className="btn btn--ghost btn--sm"
              onClick={() => setShowAllSymptoms(!showAllSymptoms)}
            >
              {showAllSymptoms ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              {showAllSymptoms ? 'Show Less' : `Show All (${COMMON_SYMPTOMS.length})`}
            </button>

            <div className="triage__custom-symptom">
              <input
                className="input-field"
                placeholder="Add custom symptom..."
                value={customSymptom}
                onChange={(e) => setCustomSymptom(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCustomSymptom()}
                id="custom-symptom-input"
              />
              <button className="btn btn--secondary btn--sm" onClick={addCustomSymptom} id="add-symptom-btn">
                <Plus size={14} /> Add
              </button>
            </div>
          </div>

          {/* Patient info */}
          <div className="triage__patient-info glass-card">
            <h3><User size={18} /> Patient Information (Optional)</h3>
            <div className="triage__patient-fields">
              <div className="triage__field">
                <label>Age</label>
                <input
                  className="input-field"
                  type="number"
                  placeholder="e.g., 32"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  id="age-input"
                />
              </div>
              <div className="triage__field">
                <label>Gender</label>
                <select
                  className="input-field"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  id="gender-select"
                >
                  <option value="">Select...</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Additional info */}
          <div className="triage__additional glass-card">
            <h3><Brain size={18} /> Additional Details</h3>
            <textarea
              className="textarea-field"
              placeholder="Describe onset, duration, severity, or any other relevant details...&#10;&#10;Example: Symptoms started 3 days ago, fever is intermittent (max 101°F), cough is dry and worsens at night."
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              rows={4}
              id="additional-info-textarea"
            />
          </div>

          {/* Selected symptoms summary */}
          {selectedSymptoms.length > 0 && (
            <div className="triage__selected-summary">
              <span className="triage__selected-label">
                <Activity size={14} /> {selectedSymptoms.length} symptom{selectedSymptoms.length > 1 ? 's' : ''} selected:
              </span>
              <div className="triage__selected-tags">
                {selectedSymptoms.map((s) => (
                  <span key={s} className="badge badge--teal">
                    {s}
                    <button onClick={() => toggleSymptom(s)} style={{ display: 'flex', cursor: 'pointer' }}>
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            className="btn btn--primary btn--lg"
            onClick={handleAnalyze}
            disabled={selectedSymptoms.length === 0 || loading}
            style={{ alignSelf: 'flex-start' }}
            id="analyze-btn"
          >
            {loading ? (
              <>
                <Activity size={18} className="prescription__spinner" /> Analyzing...
              </>
            ) : (
              <>
                <Stethoscope size={18} /> Run Differential Analysis
              </>
            )}
          </button>

          {errorMsg && (
            <div style={{ marginTop: 16, padding: 12, backgroundColor: 'rgba(255, 107, 107, 0.1)', color: 'var(--accent-coral)', borderRadius: 8, fontSize: '0.85rem' }}>
              <strong>Error:</strong> {errorMsg}
            </div>
          )}
        </div>
      ) : (
        <div className="triage__results animate-fade-in-up">
          {/* Risk level banner */}
          <div className={`triage__risk-banner triage__risk-banner--${result.risk_level}`}>
            <div className="triage__risk-icon">
              {result.risk_level === 'low' && <Shield size={24} />}
              {result.risk_level === 'moderate' && <AlertTriangle size={24} />}
              {result.risk_level === 'high' && <HeartPulse size={24} />}
            </div>
            <div>
              <h3>{getRiskLabel(result.risk_level)}</h3>
              <p>{result.disclaimer}</p>
            </div>
          </div>

          {/* Red flags */}
          {result.red_flags.length > 0 && (
            <div className="triage__red-flags glass-card">
              <AlertTriangle size={18} />
              <div>
                {result.red_flags.map((flag, i) => (
                  <p key={i}>{flag}</p>
                ))}
              </div>
            </div>
          )}

          {/* Differential diagnoses */}
          <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Stethoscope size={18} /> Differential Diagnoses
          </h3>
          <div className="triage__differentials stagger-children">
            {result.differentials.map((d, i) => (
              <div key={i} className="triage__diff-card glass-card">
                <div className="triage__diff-header">
                  <div>
                    <span className={`badge badge--${getRiskColor(d.severity)}`}>
                      {d.severity} severity
                    </span>
                    <h4>
                      {d.condition}
                      {d.layman_term && <span style={{ fontWeight: 'normal', opacity: 0.8, fontSize: '0.85em', marginLeft: 6 }}>({d.layman_term})</span>}
                    </h4>
                    {d.icd10_code && (
                      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="badge badge--blue" title="Medical Billing Code">ICD-10: {d.icd10_code}</span>
                          <a href={`https://icd10data.com/search?s=${d.icd10_code}`} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: 'var(--accent-teal)' }}>Verify ↗</a>
                        </div>
                        {d.icd10_evidence && (
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', borderLeft: '2px solid var(--accent-blue)', paddingLeft: 8 }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Audit Evidence:</span> "{d.icd10_evidence}"
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="triage__probability">
                    <div className="triage__prob-circle">
                      <svg viewBox="0 0 36 36" className="triage__prob-svg">
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="rgba(255,255,255,0.06)"
                          strokeWidth="3"
                        />
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke={d.probability >= 60 ? 'var(--accent-teal)' : d.probability >= 30 ? 'var(--accent-amber)' : 'var(--text-muted)'}
                          strokeWidth="3"
                          strokeDasharray={`${d.probability}, 100`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="triage__prob-value">{d.probability}%</span>
                    </div>
                    <span className="triage__prob-label">Likelihood</span>
                  </div>
                </div>
                <p className="triage__diff-reasoning">{d.reasoning}</p>
              </div>
            ))}
          </div>

          {/* Follow-up questions */}
          <div className="triage__followup glass-card">
            <h3><HelpCircle size={18} /> Follow-Up Questions</h3>
            <p className="triage__followup-desc">Answer these to refine the assessment:</p>
            <ol className="triage__followup-list">
              {result.follow_up_questions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ol>
          </div>

          {/* Actions */}
          <div className="prescription__actions">
            <button className="btn btn--primary" onClick={() => setResult(null)} id="new-assessment-btn">
              New Assessment
            </button>
            <button className="btn btn--ghost" onClick={() => setResult(null)} id="reset-triage-btn">
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
