import { useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'
import { useMed } from '../context/MedContext'
import { Navigate, useNavigate } from 'react-router-dom'
import { History as HistoryIcon, FileText, Calendar, ArrowRight, Loader2, Pill } from 'lucide-react'

export default function History() {
  const { user, setPrescriptionData, setMedications } = useMed()
  const navigate = useNavigate()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchHistory()
    }
  }, [user])

  // Protect route
  if (!user) {
    return <Navigate to="/auth" replace />
  }

  const fetchHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('prescription_history')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setHistory(data || [])
    } catch (error) {
      console.error("Error fetching history:", error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleViewPrescription = (json_data, ocrText) => {
    setPrescriptionData(json_data)
    if (json_data.medications && Array.isArray(json_data.medications)) {
      setMedications(json_data.medications.map(m => m.name))
    } else {
      setMedications([])
    }
    navigate('/prescription', { state: { viewHistoricalData: json_data, ocrText: ocrText } })
  }

  return (
    <div className="animate-fade-in" style={{ padding: '40px 20px', maxWidth: 800, margin: '0 auto' }}>
      <div className="section-header" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
        <div className="badge badge--amber" style={{ marginBottom: 12 }}>
          <HistoryIcon size={12} /> Dashboard
        </div>
        <h1>Prescription <span className="gradient-text">History</span></h1>
        <p>Your secure archive of all scanned and decoded medical prescriptions.</p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
          <Loader2 size={32} className="spin" style={{ color: 'var(--accent-teal)' }} />
        </div>
      ) : history.length === 0 ? (
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
          <FileText size={40} style={{ opacity: 0.3, marginBottom: 16 }} />
          <h3>No Prescriptions Found</h3>
          <p style={{ opacity: 0.7, marginBottom: 24 }}>You haven't scanned any prescriptions yet.</p>
          <button className="btn btn--primary" onClick={() => navigate('/prescription')}>
            Scan a Prescription
          </button>
        </div>
      ) : (
        <div className="history-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {history.map((item) => {
            const data = item.extracted_json
            const dateStr = new Date(item.created_at).toLocaleDateString(undefined, {
              year: 'numeric', month: 'short', day: 'numeric'
            })

            return (
              <div key={item.id} className="glass-card history-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.6, fontSize: '0.85rem', marginBottom: 8 }}>
                      <Calendar size={14} /> {dateStr}
                    </div>
                    <h3 style={{ margin: 0, color: data.diagnosis ? 'inherit' : 'var(--text-muted)' }}>
                      {data.diagnosis || 'No Diagnosis Detected'}
                    </h3>
                  </div>
                  {data.icd10_code && (
                    <span className="badge badge--blue">ICD-10: {data.icd10_code}</span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 16, borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 12, marginTop: 4 }}>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: '0.8rem', opacity: 0.6, display: 'block' }}>Doctor</span>
                    <span style={{ fontSize: '0.9rem' }}>{data.doctor || 'Unknown'}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: '0.8rem', opacity: 0.6, display: 'flex', alignItems: 'center', gap: 4 }}><Pill size={12}/> Medications</span>
                    <span style={{ fontSize: '0.9rem' }}>{data.medications?.length || 0} extracted</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                  <button className="btn btn--ghost btn--sm" onClick={() => handleViewPrescription(data, item.ocr_text)}>
                    View Details <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
