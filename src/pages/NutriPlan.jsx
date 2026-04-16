import { useState } from 'react'
import { useMed } from '../context/MedContext'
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

const MOCK_NUTRITION = {
  disclaimer: 'These dietary suggestions are AI-generated based on general pharmacological principles. Consult your doctor or dietitian for personalized advice.',
  absorption_boosters: [
    {
      medication: 'Amoxicillin',
      tip: 'Take with a full glass of water. Food does not significantly affect absorption, but taking after meals reduces stomach upset.',
      foods: ['Water', 'Light meals', 'Yogurt (probiotic)'],
      icon: '💊',
    },
    {
      medication: 'Omeprazole',
      tip: 'Take 30 minutes before breakfast on an empty stomach for maximum acid suppression. Avoid large meals immediately after.',
      foods: ['Empty stomach', 'Light breakfast after 30min'],
      icon: '🫗',
    },
    {
      medication: 'Cetirizine',
      tip: 'Can be taken with or without food. Absorption is not significantly affected by meals.',
      foods: ['Flexible timing', 'Water'],
      icon: '💧',
    },
  ],
  foods_to_avoid: [
    {
      medication: 'Amoxicillin',
      avoid: 'Grapefruit juice',
      reason: 'May interfere with drug metabolism via CYP enzymes. Though mild for Amoxicillin, it\'s a good general practice to avoid grapefruit with medications.',
    },
    {
      medication: 'Omeprazole',
      avoid: 'Alcohol, spicy food, citrus on empty stomach',
      reason: 'These can increase stomach acid production, counteracting the purpose of Omeprazole therapy.',
    },
    {
      medication: 'Cetirizine',
      avoid: 'Alcohol',
      reason: 'Both Cetirizine and alcohol cause drowsiness. Combined use may significantly impair alertness and motor skills.',
    },
    {
      medication: 'General (Antibiotics)',
      avoid: 'Excessive dairy (within 2hrs of antibiotic dose)',
      reason: 'Calcium in dairy can bind to certain antibiotics and reduce absorption. Space dairy intake 2 hours from antibiotic doses.',
    },
  ],
  meal_plan: {
    breakfast: {
      time: '8:00 AM',
      items: [
        'Oatmeal with banana slices and honey',
        'Boiled eggs (protein for recovery)',
        'Warm turmeric milk (anti-inflammatory)',
      ],
      notes: 'Take Omeprazole 30 min before this meal. Light and easy to digest.',
      medication_timing: 'Omeprazole (7:30 AM, empty stomach)',
    },
    mid_morning: {
      time: '10:30 AM',
      items: [
        'Amoxicillin dose with a glass of water',
        'Probiotic yogurt (to support gut flora during antibiotics)',
        'A handful of almonds',
      ],
      notes: 'Probiotics help counter antibiotic-related gut disruption.',
      medication_timing: 'Amoxicillin (after a light snack)',
    },
    lunch: {
      time: '1:00 PM',
      items: [
        'Steamed rice with dal (lentil soup)',
        'Cooked spinach (iron + vitamins)',
        'Grilled chicken breast or paneer',
        'Herbal tea or warm water',
      ],
      notes: 'Balanced meal with protein, iron, and easy-to-digest carbs. Avoid excessively spicy preparations.',
      medication_timing: 'Ambrodil syrup (before lunch)',
    },
    evening_snack: {
      time: '5:00 PM',
      items: [
        'Fresh fruit: apple or papaya (enzyme-rich)',
        'Warm ginger-lemon water',
        'Amoxicillin second dose with water',
      ],
      notes: 'Ginger supports digestion and has mild anti-inflammatory properties.',
      medication_timing: 'Amoxicillin (second dose)',
    },
    dinner: {
      time: '8:00 PM',
      items: [
        'Light khichdi (rice + lentils, easy digest)',
        'Vegetable soup (carrots, beans, potatoes)',
        'A glass of warm milk before bed (aids sleep)',
      ],
      notes: 'Keep dinner light for faster recovery. Avoid heavy, oily food.',
      medication_timing: 'Cetirizine (at bedtime), Amoxicillin (third dose after dinner)',
    },
  },
  nutrient_synergies: [
    {
      nutrient: 'Vitamin C',
      benefit: 'Boosts immune recovery and enhances iron absorption from food',
      sources: 'Oranges, lemons, amla (Indian gooseberry), bell peppers',
    },
    {
      nutrient: 'Zinc',
      benefit: 'Supports immune function and may reduce duration of respiratory infections',
      sources: 'Pumpkin seeds, chickpeas, lentils, cashews',
    },
    {
      nutrient: 'Probiotics',
      benefit: 'Crucial during antibiotic therapy to maintain healthy gut microbiome',
      sources: 'Yogurt, buttermilk, fermented foods (kimchi, sauerkraut)',
    },
    {
      nutrient: 'Omega-3',
      benefit: 'Anti-inflammatory properties support recovery from respiratory infections',
      sources: 'Flaxseeds, walnuts, fatty fish (salmon, mackerel)',
    },
  ],
}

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
  const { medications, patientInfo } = useMed()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const generate = async () => {
    setLoading(true)
    try {
      const medList = medications.length > 0 ? medications : ['Amoxicillin', 'Omeprazole', 'Cetirizine']
      const nutritionPlan = await generateNutritionPlan(medList, patientInfo)
      setResult(nutritionPlan)
    } catch (error) {
      console.error('Nutrition plan generation failed:', error)
      const errDump = error && typeof error === 'object' ? JSON.stringify(error, Object.getOwnPropertyNames(error)) : String(error)
      setErrorMsg(`[DEBUG API DUMP] ${errDump}`)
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
            <div className="nutri__start-icon">
              <Salad size={40} />
            </div>
            <h3>Generate Your Personalized Nutri-Plan</h3>
            <p>Based on your current medications, we'll create a meal plan that maximizes drug absorption and supports recovery.</p>
            {medications.length > 0 && (
              <div className="nutri__start-meds">
                <span className="nutri__start-meds-label">Medications detected:</span>
                <div className="nutri__start-meds-tags">
                  {medications.map((m) => <span key={m} className="badge badge--teal">{m}</span>)}
                </div>
              </div>
            )}
            <button className="btn btn--primary btn--lg" onClick={generate} disabled={loading} id="generate-plan-btn">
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
                    <h4>{b.medication}</h4>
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
                    <strong>{item.medication}</strong>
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
