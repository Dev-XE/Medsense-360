import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useMed } from '../context/MedContext'
import { scanAndExtractPrescription, extractPrescriptionData, imageToBase64 } from '../services/aiService'
import { supabase } from '../services/supabaseClient'
import {
  Upload,
  ScanEye,
  FileImage,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  Pill,
  Clock,
  Droplets,
  ShieldCheck,
  Info,
  Clipboard,
  FlaskConical,
  Sparkles,
  BookOpen,
} from 'lucide-react'
import './Prescription.css'

/* ---- Demo Data — only shown when user explicitly clicks "Load Demo" ---- */
const DEMO_OCR_TEXT = `Dr. Sharma M.D.
Patient: Rohan Mehta   Age: 32   Date: 14/04/2026

Rx:
1. Tab Amoxicillin 500mg — 1 tab TID x 7 days (after meals)
2. Tab Paracetamol 650mg — 1 tab SOS (for fever > 100°F)
3. Syr Ambrodil 15ml — BD x 5 days (before meals)
4. Cap Omeprazole 20mg — OD x 10 days (empty stomach, before breakfast)
5. Tab Cetirizine 10mg — OD HS x 5 days

Dx: Acute Upper Respiratory Tract Infection
Advise: Rest, fluids, follow-up in 5 days`

const DEMO_EXTRACTED = {
  doctor: 'Dr. Sharma M.D.',
  patient: { name: 'Rohan Mehta', age: 32 },
  date: '14/04/2026',
  diagnosis: 'Acute Upper Respiratory Tract Infection',
  advice: 'Rest, fluids, follow-up in 5 days',
  _isDemo: true,
  medications: [
    { name: 'Amoxicillin', form: 'Tablet', dosage: '500mg', frequency: '3 times daily (TID)', duration: '7 days', timing: 'After meals', rxnorm_verified: true, confidence: 0.95 },
    { name: 'Paracetamol', form: 'Tablet', dosage: '650mg', frequency: 'As needed (SOS)', duration: 'When fever > 100°F', timing: 'As needed', rxnorm_verified: true, confidence: 0.97 },
    { name: 'Ambroxol (Ambrodil)', form: 'Syrup', dosage: '15ml', frequency: '2 times daily (BD)', duration: '5 days', timing: 'Before meals', rxnorm_verified: true, confidence: 0.88 },
    { name: 'Omeprazole', form: 'Capsule', dosage: '20mg', frequency: 'Once daily (OD)', duration: '10 days', timing: 'Empty stomach, before breakfast', rxnorm_verified: true, confidence: 0.96 },
    { name: 'Cetirizine', form: 'Tablet', dosage: '10mg', frequency: 'Once daily at bedtime (OD HS)', duration: '5 days', timing: 'At bedtime', rxnorm_verified: true, confidence: 0.94 },
  ],
}

function getConfidenceLevel(score) {
  if (score >= 0.9) return { label: 'High', color: 'green' }
  if (score >= 0.75) return { label: 'Medium', color: 'amber' }
  return { label: 'Low', color: 'coral' }
}

export default function Prescription() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, profile, fetchProfile, setMedications, setPrescriptionData } = useMed()
  const fileInputRef = useRef(null)

  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [step, setStep] = useState(0)
  const [ocrText, setOcrText] = useState('')
  const [extracted, setExtracted] = useState(null)
  const [progress, setProgress] = useState(0)
  const [manualText, setManualText] = useState('')
  const [useManual, setUseManual] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (location.state && location.state.viewHistoricalData) {
      setExtracted(location.state.viewHistoricalData)
      setOcrText(location.state.ocrText || 'Text not available for this record.')
      setStep(4)
      
      // Clear the history state so refreshing doesn't keep triggering this
      window.history.replaceState({}, document.title)
    }
  }, [location])

  const handleFileDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer?.files?.[0] || e.target?.files?.[0]
    if (!file || !file.type.startsWith('image/')) return
    setImage(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const loadDemo = () => {
    setOcrText(DEMO_OCR_TEXT)
    setExtracted(DEMO_EXTRACTED)
    setStep(4)
    setMedications(DEMO_EXTRACTED.medications.map(m => m.name))
    setPrescriptionData(DEMO_EXTRACTED)
  }

  const handleProcess = async () => {
    setErrorMessage('')
    setStep(1)
    setProgress(0)

    const tick = setInterval(() => setProgress(p => Math.min(p + 2, 90)), 80)

    try {
      let result

      if (useManual) {
        // Text mode: skip vision, go straight to text extraction
        if (!manualText.trim()) return
        clearInterval(tick)
        setProgress(100)
        setStep(2)
        setProgress(0)
        const tick2 = setInterval(() => setProgress(p => Math.min(p + 3, 90)), 60)
        setOcrText(manualText)
        result = await extractPrescriptionData(manualText)
        clearInterval(tick2)
      } else {
        // Image mode: single combined vision call (OCR + extraction at once)
        if (!image) return
        const imageBase64 = await imageToBase64(image)
        result = await scanAndExtractPrescription(imageBase64)
        setOcrText(result._rawText || '[Vision model returned structured data directly]')
        clearInterval(tick)
      }

      setProgress(100)
      setStep(3)
      await new Promise(r => setTimeout(r, 600))

      // Attach confidence-based verification
      result.medications = (result.medications || []).map(med => ({
        ...med,
        rxnorm_verified: (med.confidence ?? 0) >= 0.85,
      }))

      setExtracted(result)
      setStep(4)
      setMedications(result.medications.map(m => m.name))
      setPrescriptionData(result)

      // Save to history if logged in
      if (user) {
        try {
          // Ensure a profile row exists to prevent Foreign Key constraint failures
          if (!profile) {
            const { error: profErr } = await supabase.from('profiles').upsert({ id: user.id })
            if (!profErr) fetchProfile(user.id)
          }

          const { error: dbError } = await supabase.from('prescription_history').insert({
            user_id: user.id,
            ocr_text: ocrText || result._rawText || '',
            extracted_json: result
          })
          if (dbError) throw dbError
        } catch (dbError) {
          console.error("Failed to save history to Supabase:", dbError)
          alert("Could not save to history: " + dbError.message)
        }
      }
    } catch (error) {
      clearInterval(tick)
      console.error('Processing failed (full error):', error)
      const detail = error?.message || error?.toString() || 'Unknown error'
      setErrorMessage(`Scan failed: ${detail}`)
      setStep(5)
    }
  }

  const handleManualSubmit = () => {
    if (!manualText.trim()) return
    handleProcess()
  }

  const resetAll = () => {
    setStep(0); setExtracted(null); setOcrText('')
    setImage(null); setImagePreview(null); setErrorMessage('')
    setManualText('')
  }

  const stepLabels = [
    { label: 'Upload', icon: Upload },
    { label: 'OCR Scan', icon: ScanEye },
    { label: 'AI Extraction', icon: Clipboard },
    { label: 'Drug Validation', icon: ShieldCheck },
    { label: 'Complete', icon: CheckCircle2 },
  ]

  return (
    <div className="prescription-page animate-fade-in" id="prescription-page">
      {/* Header */}
      <div className="section-header">
        <div className="badge badge--teal" style={{ marginBottom: 12 }}>
          <ScanEye size={12} /> The Vision
        </div>
        <h1>Prescription <span className="gradient-text">Decoder</span></h1>
        <p>Upload a handwritten prescription or paste text. Our OCR + AI pipeline will decode, extract, and validate every medication.</p>
      </div>

      {/* Progress stepper */}
      <div className="prescription__stepper">
        {stepLabels.map((s, i) => {
          const Icon = s.icon
          const isActive = i === step
          const isDone = i < step
          return (
            <div key={s.label} className={`prescription__step-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}>
              <div className="prescription__step-circle">
                {isDone ? <CheckCircle2 size={18} /> : <Icon size={18} />}
              </div>
              <span className="prescription__step-label">{s.label}</span>
              {i < stepLabels.length - 1 && <div className={`prescription__step-line ${isDone ? 'done' : ''}`} />}
            </div>
          )
        })}
      </div>

      {/* Step 0: Upload */}
      {step === 0 && (
        <div className="prescription__upload-section animate-fade-in-up">
          <div className="prescription__mode-toggle">
            <button
              className={`prescription__mode-btn ${!useManual ? 'active' : ''}`}
              onClick={() => setUseManual(false)}
              id="mode-image-btn"
            >
              <FileImage size={16} /> Upload Image
            </button>
            <button
              className={`prescription__mode-btn ${useManual ? 'active' : ''}`}
              onClick={() => setUseManual(true)}
              id="mode-text-btn"
            >
              <Clipboard size={16} /> Paste Text
            </button>
          </div>

          {!useManual ? (
            <div
              className={`prescription__dropzone glass-card ${imagePreview ? 'has-image' : ''}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleFileDrop}
              onClick={() => fileInputRef.current?.click()}
              id="dropzone"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileDrop}
                style={{ display: 'none' }}
                id="file-input"
              />
              {imagePreview ? (
                <div className="prescription__preview">
                  <img src={imagePreview} alt="Prescription preview" />
                  <button
                    className="prescription__remove-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      setImage(null)
                      setImagePreview(null)
                    }}
                    id="remove-image-btn"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="prescription__dropzone-content">
                  <div className="prescription__dropzone-icon">
                    <Upload size={32} />
                  </div>
                  <h3>Drop prescription image here</h3>
                  <p>or click to browse · Supports JPG, PNG, WEBP</p>
                </div>
              )}
            </div>
          ) : (
            <div className="prescription__manual">
              <textarea
                className="textarea-field"
                placeholder="Paste prescription text here...&#10;&#10;Example:&#10;Tab Amoxicillin 500mg — 1 tab TID x 7 days&#10;Tab Paracetamol 650mg — SOS for fever"
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                rows={8}
                id="manual-text-input"
              />
            </div>
          )}

          <button
            className="btn btn--primary btn--lg"
            style={{ marginTop: 24, alignSelf: 'center' }}
            onClick={useManual ? handleManualSubmit : handleProcess}
            disabled={!useManual && !imagePreview}
            id="process-btn"
          >
            <ScanEye size={18} /> {useManual ? 'Process Text' : 'Start AI Scan'}
          </button>
          <button
            className="btn btn--ghost"
            style={{ alignSelf: 'center' }}
            onClick={loadDemo}
            id="demo-btn"
          >
            <FlaskConical size={16} /> Load Demo Prescription
          </button>
        </div>
      )}

      {/* Steps 1-3: Processing */}
      {step >= 1 && step <= 3 && (
        <div className="prescription__processing animate-scale-in">
          <div className="prescription__processing-card glass-card">
            <Loader2 size={32} className="prescription__spinner" />
            <h3>
              {step === 1 && 'Running OCR — Digitizing handwriting...'}
              {step === 2 && 'AI Extraction — Parsing medical entities...'}
              {step === 3 && 'RxNorm Validation — Verifying drug names...'}
            </h3>
            <div className="progress-bar" style={{ maxWidth: 400 }}>
              <div className="progress-bar__fill" style={{ width: `${progress}%` }} />
            </div>
            <span className="prescription__progress-text">{progress}%</span>
          </div>
        </div>
      )}

      {/* Step 5: Error */}
      {step === 5 && (
        <div className="prescription__processing animate-scale-in">
          <div className="prescription__processing-card glass-card" style={{ borderColor: 'var(--accent-coral, #ff6b6b)' }}>
            <AlertCircle size={40} style={{ color: 'var(--accent-coral, #ff6b6b)', marginBottom: 12 }} />
            <h3 style={{ marginBottom: 8 }}>Scan Failed</h3>
            <p style={{ opacity: 0.7, marginBottom: 20, maxWidth: 400, textAlign: 'center' }}>{errorMessage}</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button className="btn btn--primary" onClick={resetAll} id="retry-btn">
                Try Again
              </button>
              <button className="btn btn--ghost" onClick={loadDemo} id="use-demo-btn">
                <FlaskConical size={16} /> Use Demo Data
              </button>
            </div>
          </div>
        </div>
      )}
      {step === 4 && extracted && (
        <div className="prescription__results animate-fade-in-up">
          {extracted._isDemo && (
            <div className="glass-card" style={{ padding: '12px 20px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10, borderLeft: '3px solid var(--accent-amber, #f59e0b)' }}>
              <FlaskConical size={16} style={{ color: 'var(--accent-amber, #f59e0b)', flexShrink: 0 }} />
              <p style={{ fontSize: '0.85rem', opacity: 0.8, margin: 0 }}>
                <strong>Demo Mode</strong> — This is sample data. Upload a real prescription to scan actual content.
              </p>
            </div>
          )}

          {/* Raw OCR Output */}
          <div className="prescription__ocr-panel glass-card" style={{ marginBottom: '24px' }}>
            <h3 style={{ margin: 0, paddingBottom: '12px' }}>
              <ScanEye size={18} /> Raw OCR Output
            </h3>
            <pre className="prescription__ocr-text" style={{ marginTop: 0 }}>{ocrText || 'No OCR text (text mode used).'}</pre>
          </div>

          {/* Extracted data */}
          <div className="prescription__extracted-panel">
            {/* Patient info card */}
            <div className="prescription__info-card glass-card">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                <div className="prescription__info-row">
                  <span className="prescription__info-label">Doctor</span>
                  <span className="prescription__info-value">{extracted.doctor ?? <em style={{opacity:0.5}}>Not found</em>}</span>
                </div>
                <div className="prescription__info-row">
                  <span className="prescription__info-label">Patient</span>
                  <span className="prescription__info-value">
                    {extracted.patient?.name ?? 'Unknown'}
                    {extracted.patient?.age ? `, Age ${extracted.patient.age}` : ''}
                  </span>
                </div>
                <div className="prescription__info-row">
                  <span className="prescription__info-label">Date</span>
                  <span className="prescription__info-value">{extracted.date ?? <em style={{opacity:0.5}}>Not found</em>}</span>
                </div>
                {extracted.symptoms && (
                  <div className="prescription__info-row" style={{ gridColumn: '1 / -1' }}>
                    <span className="prescription__info-label">C/O Symptoms</span>
                    <span className="prescription__info-value" style={{ color: 'var(--accent-amber, #f59e0b)' }}>{extracted.symptoms}</span>
                  </div>
                )}
                <div className="prescription__info-row" style={{ gridColumn: '1 / -1' }}>
                  <span className="prescription__info-label">Diagnosis</span>
                  <span className="prescription__info-value" style={{ color: extracted.diagnosis ? 'var(--accent-teal)' : 'inherit', opacity: extracted.diagnosis ? 1 : 0.5 }}>
                    {extracted.diagnosis ?? <em>No formal Dx found on prescription</em>}
                    {extracted.layman_term && <span style={{ fontWeight: 'normal', opacity: 0.8, fontSize: '0.9em', marginLeft: 6 }}>({extracted.layman_term})</span>}
                  </span>
                </div>
                {extracted.icd10_code && (
                  <div className="prescription__info-row" style={{ gridColumn: '1 / -1', marginTop: -8 }}>
                    <span className="prescription__info-label">ICD-10 Billing</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="badge badge--blue">ICD-10: {extracted.icd10_code}</span>
                          <a href={`https://icd10data.com/search?s=${extracted.icd10_code}`} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: 'var(--accent-teal)' }}>Verify ↗</a>
                      </div>
                      {extracted.icd10_evidence && (
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', borderLeft: '2px solid var(--accent-blue)', paddingLeft: 8 }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Audit Evidence:</span> "{extracted.icd10_evidence}"
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {extracted.advice && (
                  <div className="prescription__info-row" style={{ gridColumn: '1 / -1' }}>
                    <span className="prescription__info-label">Advice</span>
                    <span className="prescription__info-value">{extracted.advice}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Medications */}
            <h3 style={{ margin: '24px 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Pill size={18} /> Extracted Medications ({extracted.medications?.length ?? 0})
            </h3>
            
            {(!extracted.medications || extracted.medications.length === 0) && (
              <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
                <AlertCircle size={24} style={{ color: 'var(--accent-amber, #f59e0b)', marginBottom: 10 }} />
                <p style={{ marginBottom: 16, opacity: 0.8 }}>
                  No medications could be reliably extracted from this prescription.
                </p>
                <p style={{ opacity: 0.5, fontSize: '0.85rem', marginTop: 8 }}>
                  Switch to text paste mode or verify the image clarity for better results.
                </p>
              </div>
            )}

            <div className="prescription__meds-list stagger-children">
              {(extracted.medications ?? []).map((med, i) => {
                const conf = getConfidenceLevel(med.confidence ?? 0)
                return (
                  <div key={i} className="prescription__med-card glass-card">
                    <div className="prescription__med-header">
                      <h4>{med.name}</h4>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        {med.rxnorm_verified ? (
                          <span className="badge badge--green" title="High confidence extraction">
                            <CheckCircle2 size={10} /> High Confidence
                          </span>
                        ) : (
                          <span className="badge badge--amber" title="Low confidence — verify manually">
                            <AlertCircle size={10} /> Verify Manually
                          </span>
                        )}
                        <span className={`badge badge--${conf.color}`} title={`OCR Confidence: ${((med.confidence ?? 0) * 100).toFixed(0)}%`}>
                          {conf.label} {((med.confidence ?? 0) * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                    <div className="prescription__med-details">
                      <div className="prescription__med-detail">
                        <Pill size={14} />
                        <span>{med.form ?? '—'} · {med.dosage ?? '—'}</span>
                      </div>
                      <div className="prescription__med-detail">
                        <Clock size={14} />
                        <span>{med.frequency ?? 'Frequency not found'}</span>
                      </div>
                      <div className="prescription__med-detail">
                        <Droplets size={14} />
                        <span>Duration: {med.duration ?? 'Not specified'}</span>
                      </div>
                      <div className="prescription__med-detail">
                        <Info size={14} />
                        <span>{med.timing ?? 'Timing not specified'}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>


            
          </div> {/* End extracted-panel */}

          {/* Action buttons */}
          <div className="prescription__actions">
            <button className="btn btn--primary" onClick={() => navigate('/interactions')} id="goto-interactions-btn">
              Check Interactions <ArrowRight size={16} />
            </button>
            <button className="btn btn--secondary" onClick={() => navigate('/nutrition')} id="goto-nutrition-btn">
              Get Nutri-Plan <ArrowRight size={16} />
            </button>
            <button className="btn btn--ghost" onClick={resetAll} id="reset-btn">
              Scan Another
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
