import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMed } from '../context/MedContext'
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
} from 'lucide-react'
import './Prescription.css'

/* ---- Mock Data (simulates OCR → LLM extraction → RxNorm validation) ---- */
const MOCK_OCR_TEXT = `Dr. Sharma M.D.
Patient: Rohan Mehta   Age: 32   Date: 14/04/2026

Rx:
1. Tab Amoxicillin 500mg — 1 tab TID x 7 days (after meals)
2. Tab Paracetamol 650mg — 1 tab SOS (for fever > 100°F)
3. Syr Ambrodil 15ml — BD x 5 days (before meals)
4. Cap Omeprazole 20mg — OD x 10 days (empty stomach, before breakfast)
5. Tab Cetirizine 10mg — OD HS x 5 days

Dx: Acute Upper Respiratory Tract Infection
Advise: Rest, fluids, follow-up in 5 days`

const MOCK_EXTRACTED = {
  doctor: 'Dr. Sharma M.D.',
  patient: { name: 'Rohan Mehta', age: 32 },
  date: '14/04/2026',
  diagnosis: 'Acute Upper Respiratory Tract Infection',
  advice: 'Rest, fluids, follow-up in 5 days',
  medications: [
    {
      name: 'Amoxicillin',
      form: 'Tablet',
      dosage: '500mg',
      frequency: '3 times daily (TID)',
      duration: '7 days',
      timing: 'After meals',
      rxnorm_verified: true,
      rxcui: '723',
      confidence: 0.95,
    },
    {
      name: 'Paracetamol',
      form: 'Tablet',
      dosage: '650mg',
      frequency: 'As needed (SOS)',
      duration: 'When fever > 100°F',
      timing: 'As needed',
      rxnorm_verified: true,
      rxcui: '161',
      confidence: 0.97,
    },
    {
      name: 'Ambrodil (Ambroxol)',
      form: 'Syrup',
      dosage: '15ml',
      frequency: '2 times daily (BD)',
      duration: '5 days',
      timing: 'Before meals',
      rxnorm_verified: true,
      rxcui: '58488',
      confidence: 0.88,
    },
    {
      name: 'Omeprazole',
      form: 'Capsule',
      dosage: '20mg',
      frequency: 'Once daily (OD)',
      duration: '10 days',
      timing: 'Empty stomach, before breakfast',
      rxnorm_verified: true,
      rxcui: '7646',
      confidence: 0.96,
    },
    {
      name: 'Cetirizine',
      form: 'Tablet',
      dosage: '10mg',
      frequency: 'Once daily at bedtime (OD HS)',
      duration: '5 days',
      timing: 'At bedtime',
      rxnorm_verified: true,
      rxcui: '20610',
      confidence: 0.94,
    },
  ],
}

function getConfidenceLevel(score) {
  if (score >= 0.9) return { label: 'High', color: 'green' }
  if (score >= 0.75) return { label: 'Medium', color: 'amber' }
  return { label: 'Low', color: 'coral' }
}

export default function Prescription() {
  const navigate = useNavigate()
  const { setMedications, setPrescriptionData } = useMed()
  const fileInputRef = useRef(null)

  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [step, setStep] = useState(0) // 0: upload, 1: OCR running, 2: extracting, 3: validating, 4: done
  const [ocrText, setOcrText] = useState('')
  const [extracted, setExtracted] = useState(null)
  const [progress, setProgress] = useState(0)
  const [manualText, setManualText] = useState('')
  const [useManual, setUseManual] = useState(false)

  const handleFileDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer?.files?.[0] || e.target?.files?.[0]
    if (!file || !file.type.startsWith('image/')) return
    setImage(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const simulateProcessing = () => {
    setStep(1)
    setProgress(0)

    // Step 1: OCR (simulate)
    const ocrInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(ocrInterval)
          return 100
        }
        return p + 4
      })
    }, 60)

    setTimeout(() => {
      clearInterval(ocrInterval)
      setProgress(100)
      setOcrText(MOCK_OCR_TEXT)
      setStep(2)
      setProgress(0)

      // Step 2: LLM extraction
      const extractInterval = setInterval(() => {
        setProgress((p) => {
          if (p >= 100) {
            clearInterval(extractInterval)
            return 100
          }
          return p + 5
        })
      }, 50)

      setTimeout(() => {
        clearInterval(extractInterval)
        setProgress(100)
        setStep(3)
        setProgress(0)

        // Step 3: RxNorm validation
        const valInterval = setInterval(() => {
          setProgress((p) => {
            if (p >= 100) {
              clearInterval(valInterval)
              return 100
            }
            return p + 8
          })
        }, 60)

        setTimeout(() => {
          clearInterval(valInterval)
          setProgress(100)
          setExtracted(MOCK_EXTRACTED)
          setStep(4)

          // Save to context
          setMedications(MOCK_EXTRACTED.medications.map(m => m.name))
          setPrescriptionData(MOCK_EXTRACTED)
        }, 800)
      }, 1200)
    }, 1800)
  }

  const handleManualSubmit = () => {
    if (!manualText.trim()) return
    simulateProcessing()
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
            onClick={useManual ? handleManualSubmit : simulateProcessing}
            disabled={!useManual && !imagePreview}
            id="process-btn"
          >
            <ScanEye size={18} /> {useManual ? 'Process Text' : 'Start OCR Scan'}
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

      {/* Step 4: Results */}
      {step === 4 && extracted && (
        <div className="prescription__results animate-fade-in-up">
          {/* Two-column layout */}
          <div className="prescription__results-grid">
            {/* Left: OCR text */}
            <div className="prescription__ocr-panel glass-card">
              <h3><ScanEye size={18} /> Raw OCR Output</h3>
              <pre className="prescription__ocr-text">{ocrText}</pre>
            </div>

            {/* Right: Extracted data */}
            <div className="prescription__extracted-panel">
              {/* Patient info card */}
              <div className="prescription__info-card glass-card">
                <div className="prescription__info-row">
                  <span className="prescription__info-label">Doctor</span>
                  <span className="prescription__info-value">{extracted.doctor}</span>
                </div>
                <div className="prescription__info-row">
                  <span className="prescription__info-label">Patient</span>
                  <span className="prescription__info-value">{extracted.patient.name}, Age {extracted.patient.age}</span>
                </div>
                <div className="prescription__info-row">
                  <span className="prescription__info-label">Date</span>
                  <span className="prescription__info-value">{extracted.date}</span>
                </div>
                <div className="prescription__info-row">
                  <span className="prescription__info-label">Diagnosis</span>
                  <span className="prescription__info-value" style={{ color: 'var(--accent-teal)' }}>
                    {extracted.diagnosis}
                  </span>
                </div>
                <div className="prescription__info-row">
                  <span className="prescription__info-label">Advice</span>
                  <span className="prescription__info-value">{extracted.advice}</span>
                </div>
              </div>

              {/* Medications */}
              <h3 style={{ margin: '24px 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Pill size={18} /> Extracted Medications ({extracted.medications.length})
              </h3>
              <div className="prescription__meds-list stagger-children">
                {extracted.medications.map((med, i) => {
                  const conf = getConfidenceLevel(med.confidence)
                  return (
                    <div key={i} className="prescription__med-card glass-card">
                      <div className="prescription__med-header">
                        <h4>{med.name}</h4>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          {med.rxnorm_verified && (
                            <span className="badge badge--green" title="RxNorm Verified">
                              <CheckCircle2 size={10} /> Verified
                            </span>
                          )}
                          <span className={`badge badge--${conf.color}`} title={`OCR Confidence: ${(med.confidence * 100).toFixed(0)}%`}>
                            {conf.label} {(med.confidence * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                      <div className="prescription__med-details">
                        <div className="prescription__med-detail">
                          <Pill size={14} />
                          <span>{med.form} · {med.dosage}</span>
                        </div>
                        <div className="prescription__med-detail">
                          <Clock size={14} />
                          <span>{med.frequency}</span>
                        </div>
                        <div className="prescription__med-detail">
                          <Droplets size={14} />
                          <span>Duration: {med.duration}</span>
                        </div>
                        <div className="prescription__med-detail">
                          <Info size={14} />
                          <span>{med.timing}</span>
                        </div>
                      </div>
                      {med.rxcui && (
                        <div className="prescription__rxcui">
                          RxCUI: {med.rxcui}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="prescription__actions">
            <button className="btn btn--primary" onClick={() => navigate('/interactions')} id="goto-interactions-btn">
              Check Interactions <ArrowRight size={16} />
            </button>
            <button className="btn btn--secondary" onClick={() => navigate('/nutrition')} id="goto-nutrition-btn">
              Get Nutri-Plan <ArrowRight size={16} />
            </button>
            <button className="btn btn--ghost" onClick={() => { setStep(0); setExtracted(null); setOcrText(''); setImage(null); setImagePreview(null) }} id="reset-btn">
              Scan Another
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
