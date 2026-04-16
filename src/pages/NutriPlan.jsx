import { useState, useEffect } from 'react'
import { useMed } from '../context/MedContext'
import { supabase } from '../services/supabaseClient'
import { generateNutritionPlan } from '../services/aiService'
import {
  Salad,
  Loader2,
  Sun,
  Cloud,
  Moon,
  Coffee,
  Apple,
  Utensils,
  AlertTriangle,
  CheckCircle2,
  Zap,
  Ban,
  Sparkles,
  Pill,
} from 'lucide-react'
import './NutriPlan.css'



const mealIcons = {
  breakfast: Sun,
  mid_morning: Coffee,
  lunch: Utensils,
  evening_snack: Apple,
  dinner: Moon,
}

const mealLabels = {
  breakfast: 'Breakfast',
  mid_morning: 'Mid-Morning',
  lunch: 'Lunch',
  evening_snack: 'Evening Snack',
  dinner: 'Dinner',
}

export default function NutriPlan() {
  const { user, medications, prescriptionData, triageData, patientInfo } = useMed()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  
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
        // Automatically select the most recent one if they just brought it into context
        const activeDiagnosis = prescriptionData?.diagnosis || triageData?.differentials?.[0]?.condition;
        if (activeDiagnosis && data.length > 0) {
          // Try to auto-select the one matching active diagnosis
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
      // Aggregate data from selected history items
      let combinedMedications = []
      let combinedDiagnoses = []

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
             })
          }
        }
      })

      const finalDiagnoses = combinedDiagnoses.join(' AND ')
      const nutritionPlan = await generateNutritionPlan(combinedMedications, finalDiagnoses, patientInfo)
      setResult(nutritionPlan)

    } catch (error) {
      console.error('Nutrition plan generation failed:', error)
      setErrorMsg('Failed to generate nutrition plan. Please ensure your AI configuration is correct.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="nutri-page animate-fade-in" id="nutri-page">
      {/* Header */}
      <div className="section-header">
        <div className="badge badge--green" style={{ marginBottom: 12 }}>
          <Salad size={12} /> The Recovery
        </div>
        <h1>Bio-Individual <span className="gradient-text">Nutri-Plan</span></h1>
        <p>Pharmacology-aware nutrition. Know which foods boost your medicine's effectiveness and which to avoid during treatment.</p>
      </div>

      {!result ? (
        <div className="nutri__start animate-fade-in-up">
          <div className="nutri__start-card glass-card">
            <h3>Generate Your Personalized Nutri-Plan</h3>
            <p>Select past conditions from your medical archive below to build a unified meal plan that maximizes healing and protects your stomach.</p>
            
            <div className="nutri__start-meds" style={{ margin: '20px 0', textAlign: 'left' }}>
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
              id="generate-plan-btn"
            >
              {loading ? <><Loader2 size={18} className="prescription__spinner" /> Generating...</> : <><Sparkles size={18} /> Generate Nutri-Plan</>}
            </button>

            {errorMsg && (
              <div style={{ marginTop: 16, padding: 12, backgroundColor: 'rgba(255, 107, 107, 0.1)', color: 'var(--accent-coral)', borderRadius: 8, fontSize: '0.85rem' }}>
                <strong>Error:</strong> {errorMsg}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="nutri__results animate-fade-in-up">
          {/* Disclaimer */}
          <div className="nutri__disclaimer">
            <AlertTriangle size={16} />
            <p>{result.disclaimer}</p>
          </div>

          {/* Absorption Boosters */}
          <section className="nutri__section">
            <h2><Zap size={20} /> Absorption Boosters</h2>
            <p className="nutri__section-desc">How to maximize your medication's effectiveness through food timing</p>
            <div className="nutri__boosters stagger-children">
              {result.absorption_boosters.map((b, i) => (
                <div key={i} className="nutri__booster-card glass-card">
                  <div className="nutri__booster-icon">{b.icon}</div>
                  <div>
                    <h4>{b.target || b.medication || 'Nutrition Focus'}</h4>
                    <p>{b.tip}</p>
                    <div className="nutri__booster-foods">
                      {b.foods.map((f) => <span key={f} className="badge badge--green">{f}</span>)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Foods to Avoid */}
          <section className="nutri__section">
            <h2><Ban size={20} /> Foods to Avoid</h2>
            <p className="nutri__section-desc">These can reduce effectiveness or cause adverse interactions</p>
            <div className="nutri__avoid-list stagger-children">
              {result.foods_to_avoid.map((item, i) => (
                <div key={i} className="nutri__avoid-card glass-card">
                  <div className="nutri__avoid-header">
                    <Pill size={16} />
                    <strong>{item.target || item.medication || 'Condition'}</strong>
                  </div>
                  <div className="nutri__avoid-food">
                    <Ban size={14} />
                    <span className="nutri__avoid-name">{item.avoid}</span>
                  </div>
                  <p className="nutri__avoid-reason">{item.reason}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Daily Meal Plan */}
          <section className="nutri__section">
            <h2><Utensils size={20} /> Daily Meal Plan</h2>
            <p className="nutri__section-desc">Optimized timing for both nutrition and medication</p>
            <div className="nutri__meals">
              {Object.entries(result.meal_plan).map(([key, meal]) => {
                const MealIcon = mealIcons[key] || Sun
                return (
                  <div key={key} className="nutri__meal-card glass-card">
                    <div className="nutri__meal-header">
                      <div className="nutri__meal-icon">
                        <MealIcon size={20} />
                      </div>
                      <div>
                        <h4>{mealLabels[key]}</h4>
                        <span className="nutri__meal-time">{meal.time}</span>
                      </div>
                    </div>
                    <ul className="nutri__meal-items">
                      {meal.items.map((item, i) => (
                        <li key={i}>
                          <CheckCircle2 size={14} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="nutri__meal-meds">
                      <Pill size={14} />
                      <span>{meal.medication_timing}</span>
                    </div>
                    <p className="nutri__meal-notes">{meal.notes}</p>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Nutrient Synergies */}
          <section className="nutri__section">
            <h2><Sparkles size={20} /> Nutrient-Drug Synergies</h2>
            <p className="nutri__section-desc">Key nutrients that support your recovery</p>
            <div className="nutri__synergies stagger-children">
              {result.nutrient_synergies.map((ns, i) => (
                <div key={i} className="nutri__synergy-card glass-card">
                  <h4 className="gradient-text">{ns.nutrient}</h4>
                  <p className="nutri__synergy-benefit">{ns.benefit}</p>
                  <div className="nutri__synergy-sources">
                    <strong>Sources:</strong> {ns.sources}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Reset */}
          <button className="btn btn--secondary" onClick={() => setResult(null)} id="reset-nutri-btn">
            Generate New Plan
          </button>
        </div>
      )}
    </div>
  )
}
