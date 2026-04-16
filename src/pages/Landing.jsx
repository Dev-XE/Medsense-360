import { useNavigate } from 'react-router-dom'
import {
  ScanEye,
  Stethoscope,
  ShieldAlert,
  Salad,
  TrendingUp,
  ArrowRight,
  Activity,
  Shield,
  Zap,
  ChevronRight,
} from 'lucide-react'
import { useMed } from '../context/MedContext'
import './Landing.css'

const FEATURES = [
  {
    icon: ScanEye,
    title: 'Prescription Decoder',
    tag: 'The Vision',
    desc: 'Upload handwritten prescriptions and let OCR + AI decode medicines, dosages, and instructions into clear, structured data.',
    color: 'teal',
    path: '/prescription',
  },
  {
    icon: Stethoscope,
    title: 'Differential Triage',
    tag: 'The Check-Up',
    desc: 'Describe symptoms and receive a differential diagnosis with 2–3 possibilities, follow-up questions, and risk assessment.',
    color: 'blue',
    path: '/triage',
  },
  {
    icon: ShieldAlert,
    title: 'Interaction Auditor',
    tag: 'The Safety Guard',
    desc: 'Check drug-drug and drug-symptom interactions. Flag dangerous combinations and get dosage safety alerts.',
    color: 'coral',
    path: '/interactions',
  },
  {
    icon: Salad,
    title: 'Bio-Individual Nutri-Plan',
    tag: 'The Recovery',
    desc: 'Get pharmacology-aware nutrition plans. Know which foods boost medicine absorption and which to avoid.',
    color: 'green',
    path: '/nutrition',
  },
  {
    icon: TrendingUp,
    title: 'Health Projection',
    tag: 'The Motivation',
    desc: 'Visualize your recovery timeline with day-by-day milestones and adherence forecasting to stay on track.',
    color: 'purple',
    path: '/recovery',
  },
]

const STATS = [
  { value: '4-Step', label: 'AI Pipeline' },
  { value: 'OCR+LLM', label: 'Multimodal' },
  { value: '5', label: 'Clinical Modules' },
  { value: 'RxNorm', label: 'Drug Validated' },
]

export default function Landing() {
  const navigate = useNavigate()
  const { user } = useMed()

  const handleNavigation = (path) => {
    if (user) {
      navigate(path)
    } else {
      // Directs to AuthPage. The AuthPage will handle Sign Up vs Log In.
      navigate('/auth')
    }
  }

  return (
    <div className="landing">
      {/* Animated background */}
      <div className="landing__bg">
        <div className="landing__orb landing__orb--1" />
        <div className="landing__orb landing__orb--2" />
        <div className="landing__orb landing__orb--3" />
        <div className="landing__grid-lines" />
      </div>

      {/* Header */}
      <header className="landing__header">
        <div className="landing__header-left">
          <div className="landing__logo-icon">
            <Activity size={20} />
          </div>
          <span className="landing__logo-text">MedSense <span className="gradient-text">360</span></span>
        </div>
        <div className="landing__header-right">
          <button className="btn btn--primary btn--sm" onClick={() => handleNavigation('/prescription')} id="header-get-started-btn">
            Get Started <ArrowRight size={16} />
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="landing__hero" id="hero-section">
        <div className="landing__hero-badge badge badge--teal">
          <Zap size={12} /> AI-Powered Clinical Intelligence
        </div>
        <h1 className="landing__hero-title animate-fade-in-up">
          Your Prescription,{' '}
          <span className="gradient-text">Decoded.</span>
          <br />
          Your Health,{' '}
          <span className="gradient-text">Protected.</span>
        </h1>
        <p className="landing__hero-desc animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          MedSense 360 transforms unreadable prescriptions into actionable health insights.
          From OCR-powered decoding to drug interaction audits and personalized recovery timelines
          — all in one intelligent platform.
        </p>
        <div className="landing__hero-actions animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <button className="btn btn--primary btn--lg" onClick={() => handleNavigation('/prescription')} id="hero-start-btn">
            Start Decoding <ArrowRight size={18} />
          </button>
          <button className="btn btn--secondary btn--lg" onClick={() => handleNavigation('/triage')} id="hero-triage-btn">
            <Stethoscope size={18} /> Check Symptoms
          </button>
        </div>

        {/* Stats */}
        <div className="landing__stats animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          {STATS.map((s) => (
            <div key={s.label} className="landing__stat">
              <span className="landing__stat-value gradient-text">{s.value}</span>
              <span className="landing__stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Pipeline visual */}
      <section className="landing__pipeline animate-fade-in-up" style={{ animationDelay: '0.35s' }}>
        <h2 className="landing__pipeline-title">How It Works</h2>
        <div className="landing__pipeline-steps">
          {[
            { step: '01', title: 'OCR Scan', desc: 'Upload & digitize prescription', icon: '📸' },
            { step: '02', title: 'AI Extraction', desc: 'LLM extracts structured data', icon: '🧠' },
            { step: '03', title: 'Drug Validation', desc: 'RxNorm API verification', icon: '💊' },
            { step: '04', title: 'Safety Analysis', desc: 'LLM interaction & safety check', icon: '🛡️' },
          ].map((item, i) => (
            <div key={item.step} className="landing__pipeline-step">
              <div className="landing__pipeline-number">{item.icon}</div>
              <div className="landing__pipeline-info">
                <span className="landing__pipeline-step-num">Step {item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
              {i < 3 && <ChevronRight size={20} className="landing__pipeline-arrow" />}
            </div>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section className="landing__features" id="features-section">
        <div className="section-header" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 'var(--font-3xl)' }}>
            Five <span className="gradient-text">Clinical Modules</span>
          </h2>
          <p style={{ margin: '0 auto' }}>
            Each module is purpose-built for a specific aspect of medication safety and health management.
          </p>
        </div>

        <div className="landing__features-grid stagger-children">
          {FEATURES.map(({ icon: Icon, title, tag, desc, color, path }) => (
            <button
              key={path}
              className={`landing__feature-card glass-card landing__feature-card--${color}`}
              onClick={() => handleNavigation(path)}
              id={`feature-card-${path.slice(1)}`}
            >
              <div className={`landing__feature-icon landing__feature-icon--${color}`}>
                <Icon size={24} />
              </div>
              <div className={`badge badge--${color}`} style={{ alignSelf: 'flex-start' }}>{tag}</div>
              <h3 className="landing__feature-title">{title}</h3>
              <p className="landing__feature-desc">{desc}</p>
              <span className="landing__feature-cta">
                Explore <ArrowRight size={14} />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Disclaimer */}
      <section className="landing__disclaimer">
        <Shield size={20} />
        <div>
          <strong>Medical Disclaimer:</strong> MedSense 360 is an AI-assisted informational tool.
          It does NOT provide medical diagnoses, prescriptions, or definitive clinical conclusions.
          Always consult a licensed healthcare professional for medical decisions.
          This system is not a substitute for professional medical advice, diagnosis, or treatment.
        </div>
      </section>

      {/* Footer */}
      <footer className="landing__footer">
        <p>© 2026 MedSense 360 · AI-Powered Clinical Intelligence · Not a medical device</p>
      </footer>
    </div>
  )
}
