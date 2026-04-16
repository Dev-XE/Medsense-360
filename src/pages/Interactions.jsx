import { useState } from 'react'
import { useMed } from '../context/MedContext'
import { checkDrugInteractions } from '../services/aiService'
import {
  ShieldAlert,
  Plus,
  X,
  AlertTriangle,
  CheckCircle2,
  Info,
  AlertOctagon,
  Pill,
  ArrowRight,
  Search,
  Loader2,
  FileText,
} from 'lucide-react'
import './Interactions.css'

const MOCK_INTERACTIONS = [
  {
    drug_a: 'Amoxicillin',
    drug_b: 'Omeprazole',
    severity: 'low',
    type: 'drug-drug',
    description: 'Omeprazole may slightly reduce the absorption of Amoxicillin. However, this interaction is generally not clinically significant at standard doses.',
    recommendation: 'No dosage adjustment typically required. Monitor for reduced antibiotic efficacy.',
    mechanism: 'Altered gastric pH may affect Amoxicillin dissolution.',
  },
  {
    drug_a: 'Paracetamol',
    drug_b: 'Amoxicillin',
    severity: 'none',
    type: 'drug-drug',
    description: 'No known clinically significant interaction between Paracetamol and Amoxicillin.',
    recommendation: 'Safe to co-administer at prescribed doses.',
    mechanism: 'N/A',
  },
  {
    drug_a: 'Cetirizine',
    drug_b: 'Ambrodil (Ambroxol)',
    severity: 'none',
    type: 'drug-drug',
    description: 'No known interaction. These medications are frequently co-prescribed for respiratory conditions.',
    recommendation: 'Safe combination. Cetirizine may cause drowsiness — caution with driving.',
    mechanism: 'N/A',
  },
  {
    drug_a: 'Omeprazole',
    drug_b: 'Cetirizine',
    severity: 'low',
    type: 'drug-drug',
    description: 'Minor potential interaction: Omeprazole may slightly increase Cetirizine blood levels via CYP enzyme modulation.',
    recommendation: 'Usually not clinically relevant. Monitor for increased drowsiness.',
    mechanism: 'CYP3A4 inhibition by Omeprazole may slightly alter Cetirizine metabolism.',
  },
  {
    drug_a: 'Amoxicillin',
    drug_b: 'Gastric Ulcer (Symptom)',
    severity: 'moderate',
    type: 'drug-symptom',
    description: 'Amoxicillin may cause gastrointestinal discomfort. In patients with existing gastric conditions, this could exacerbate symptoms.',
    recommendation: 'Take with food. Omeprazole co-administration provides gastroprotection. Report persistent GI symptoms.',
    mechanism: 'Direct mucosal irritation by oral antibiotics.',
  },
]

function getSeverityConfig(severity) {
  switch (severity) {
    case 'none': return { label: 'No Interaction', color: 'green', icon: CheckCircle2 }
    case 'low': return { label: 'Minor', color: 'amber', icon: Info }
    case 'moderate': return { label: 'Moderate', color: 'coral', icon: AlertTriangle }
    case 'high': return { label: 'Severe', color: 'coral', icon: AlertOctagon }
    default: return { label: 'Unknown', color: 'blue', icon: Info }
  }
}

export default function Interactions() {
  const { medications } = useMed()
  const [medList, setMedList] = useState(
    medications.length > 0 ? medications : ['Amoxicillin', 'Paracetamol', 'Omeprazole', 'Cetirizine', 'Ambrodil (Ambroxol)']
  )
  const [newMed, setNewMed] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [filter, setFilter] = useState('all')

  const addMed = () => {
    const trimmed = newMed.trim()
    if (trimmed && !medList.includes(trimmed)) {
      setMedList((prev) => [...prev, trimmed])
      setNewMed('')
    }
  }

  const removeMed = (med) => {
    setMedList((prev) => prev.filter((m) => m !== med))
  }

  const runCheck = async () => {
    if (medList.length < 2) return
    setLoading(true)
    try {
      const interactions = await checkDrugInteractions(medList)
      setResults(interactions)
    } catch (error) {
      console.error('Interaction check failed:', error)
      const errDump = error && typeof error === 'object' ? JSON.stringify(error, Object.getOwnPropertyNames(error)) : String(error)
      setErrorMsg(`[DEBUG API DUMP] ${errDump}`)
    } finally {
      setLoading(false)
    }
  }

  const filteredResults = results?.filter((r) => {
    if (filter === 'all') return true
    if (filter === 'issues') return r.severity !== 'none'
    if (filter === 'safe') return r.severity === 'none'
    return true
  })

  const issueCount = results?.filter((r) => r.severity !== 'none').length || 0

  return (
    <div className="interactions-page animate-fade-in" id="interactions-page">
      {/* Header */}
      <div className="section-header">
        <div className="badge badge--coral" style={{ marginBottom: 12 }}>
          <ShieldAlert size={12} /> The Safety Guard
        </div>
        <h1>Contraindication & <span className="gradient-text">Dosage Auditor</span></h1>
        <p>Check drug-drug and drug-symptom interactions. Identify dangerous combinations and receive safety recommendations.</p>
      </div>

      {/* Medication input */}
      <div className="interactions__input glass-card">
        <h3><Pill size={18} /> Current Medications</h3>
        <div className="interactions__med-tags">
          {medList.map((med) => (
            <span key={med} className="interactions__med-tag">
              {med}
              <button onClick={() => removeMed(med)} className="interactions__med-remove">
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
        <div className="interactions__add-row">
          <input
            className="input-field"
            placeholder="Add medication name..."
            value={newMed}
            onChange={(e) => setNewMed(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addMed()}
            id="add-med-input"
          />
          <button className="btn btn--secondary btn--sm" onClick={addMed} id="add-med-btn">
            <Plus size={14} /> Add
          </button>
        </div>

        <button
          className="btn btn--primary"
          onClick={runCheck}
          disabled={medList.length < 2 || loading}
          style={{ marginTop: 16 }}
          id="run-check-btn"
        >
          {loading ? <><Loader2 size={18} className="prescription__spinner" /> Checking...</> : <><Search size={18} /> Run Interaction Check</>}
        </button>

        {errorMsg && (
          <div style={{ marginTop: 16, padding: 12, backgroundColor: 'rgba(255, 107, 107, 0.1)', color: 'var(--accent-coral)', borderRadius: 8, fontSize: '0.85rem' }}>
            <strong>Error:</strong> {errorMsg}
          </div>
        )}
      </div>

      {/* Results */}
      {results && (
        <div className="interactions__results animate-fade-in-up">
          {/* Summary */}
          <div className="interactions__summary">
            <div className={`interactions__summary-card glass-card ${issueCount > 0 ? 'has-issues' : ''}`}>
              <div className="interactions__summary-stat">
                <span className="interactions__summary-number">{results.length}</span>
                <span className="interactions__summary-label">Pairs Checked</span>
              </div>
              <div className="interactions__summary-stat">
                <span className="interactions__summary-number" style={{ color: issueCount > 0 ? 'var(--accent-coral)' : 'var(--accent-green)' }}>
                  {issueCount}
                </span>
                <span className="interactions__summary-label">
                  {issueCount > 0 ? 'Issues Found' : 'All Clear'}
                </span>
              </div>
              <div className="interactions__summary-stat">
                <span className="interactions__summary-number" style={{ color: 'var(--accent-green)' }}>
                  {results.length - issueCount}
                </span>
                <span className="interactions__summary-label">Safe Pairs</span>
              </div>
            </div>
          </div>

          {/* Filter */}
          <div className="interactions__filter">
            {['all', 'issues', 'safe'].map((f) => (
              <button
                key={f}
                className={`interactions__filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? 'All' : f === 'issues' ? `⚠ Issues (${issueCount})` : '✓ Safe'}
              </button>
            ))}
          </div>

          {/* Interaction matrix */}
          <div className="interactions__matrix">
            <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldAlert size={18} /> Interaction Matrix
            </h3>
            <div className="interactions__matrix-grid">
              {/* Header row */}
              <div className="interactions__matrix-corner"></div>
              {medList.map((m) => (
                <div key={m} className="interactions__matrix-header">{m.split(' ')[0]}</div>
              ))}
              {/* Data rows */}
              {medList.map((row, ri) => (
                <>
                  <div key={`label-${ri}`} className="interactions__matrix-row-label">{row.split(' ')[0]}</div>
                  {medList.map((col, ci) => {
                    if (ri === ci) return <div key={`${ri}-${ci}`} className="interactions__matrix-cell self">—</div>
                    const interaction = results.find(
                      (r) => (r.drug_a === row && r.drug_b === col) || (r.drug_a === col && r.drug_b === row)
                    )
                    const sev = interaction ? interaction.severity : 'unknown'
                    return (
                      <div key={`${ri}-${ci}`} className={`interactions__matrix-cell interactions__matrix-cell--${sev}`}>
                        {sev === 'none' ? '✓' : sev === 'low' ? '⚡' : sev === 'moderate' ? '⚠' : sev === 'high' ? '🚫' : '?'}
                      </div>
                    )
                  })}
                </>
              ))}
            </div>
            <div className="interactions__matrix-legend">
              <span><span className="interactions__legend-dot" style={{ background: 'var(--accent-green)' }} /> Safe</span>
              <span><span className="interactions__legend-dot" style={{ background: 'var(--accent-amber)' }} /> Minor</span>
              <span><span className="interactions__legend-dot" style={{ background: 'var(--accent-coral)' }} /> Moderate/Severe</span>
            </div>
          </div>

          {/* Detail cards */}
          <div className="interactions__details stagger-children">
            {filteredResults.map((interaction, i) => {
              const config = getSeverityConfig(interaction.severity)
              const Icon = config.icon
              return (
                <div key={i} className={`interactions__detail-card glass-card interactions__detail-card--${config.color}`}>
                  <div className="interactions__detail-header">
                    <div className="interactions__detail-drugs">
                      <span className="interactions__drug-name">{interaction.drug_a}</span>
                      <span className="interactions__detail-x">×</span>
                      <span className="interactions__drug-name">{interaction.drug_b}</span>
                    </div>
                    <div className="interactions__detail-badges">
                      <span className={`badge badge--${config.color}`}>
                        <Icon size={10} /> {config.label}
                      </span>
                      <span className="badge badge--blue">{interaction.type}</span>
                    </div>
                  </div>
                  <p className="interactions__detail-desc">{interaction.description}</p>
                  {interaction.mechanism !== 'N/A' && (
                    <div className="interactions__detail-mechanism">
                      <strong>Mechanism:</strong> {interaction.mechanism}
                    </div>
                  )}
                  <div className="interactions__detail-recommendation">
                    <ArrowRight size={14} />
                    <span><strong>Recommendation:</strong> {interaction.recommendation}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
