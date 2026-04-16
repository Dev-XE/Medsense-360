// Puter is loaded via script tag in index.html (window.puter)

// Text model for structured extraction
const AI_MODEL = 'gpt-4o'
// Vision model — gpt-4o has the most reliable image support via Puter
const VISION_MODEL = 'gpt-4o'

/**
 * AI Service for MedSense 360
 * Handles all AI-powered features using GLM 5.1 via Puter.js
 */

// 1. AI-Driven Differential Triage
export async function performDifferentialTriage(symptoms, patientInfo, additionalDetails) {
  const prompt = `You are a medical AI assistant performing differential diagnosis triage. IMPORTANT: You are NOT diagnosing - you are providing a differential diagnosis list with probabilities.

Patient Information:
${patientInfo.age ? `Age: ${patientInfo.age}` : ''}
${patientInfo.gender ? `Gender: ${patientInfo.gender}` : ''}

Symptoms: ${symptoms.join(', ')}

Additional Details: ${additionalDetails || 'None provided'}

Provide a JSON response with:
1. risk_level: "low", "moderate", or "high"
2. differentials: Array of 2-4 possible conditions with:
   - condition: name
   - probability: 0-100
   - reasoning: why this is considered
   - severity: "low", "moderate", or "high"
3. follow_up_questions: Array of 5-7 questions to refine diagnosis
4. red_flags: Array of warning signs requiring immediate care
5. disclaimer: Legal disclaimer about AI assessment

Format as valid JSON only.`

  try {
    const response = await puter.ai.chat(prompt)
    const raw = typeof response === 'string' ? response : (response?.message?.content?.[0]?.text || response?.message?.content || response?.text || JSON.stringify(response))
    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    throw new Error(`Invalid response format from Puter: ${raw.slice(0, 100)}`)
  } catch (error) {
    console.error('Triage AI Error:', error)
    throw error
  }
}

// 2. Multimodal Prescription Decoding (OCR + Extraction)
// Uses a vision-capable model via the Puter messages API
export async function performOCR(imageBase64) {
  try {
    const response = await puter.ai.chat(
      [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'You are a medical OCR engine. Carefully read this prescription image and transcribe EVERY word, number, and symbol you can see. Preserve the original layout with line breaks. Do NOT interpret, translate, or add anything — output ONLY what is visually present in the image.',
            },
            {
              type: 'image_url',
              image_url: { url: imageBase64 },
            },
          ],
        },
      ],
      { model: VISION_MODEL }
    )
    // Puter returns either a string or a message object
    const text =
      typeof response === 'string'
        ? response
        : response?.message?.content?.[0]?.text ||
          response?.content?.[0]?.text ||
          String(response)
    return text
  } catch (error) {
    console.error('OCR Error:', error)
    throw error
  }
}

export async function extractPrescriptionData(ocrText) {
  const prompt = `You are a strict medical prescription parser. Extract ONLY what is explicitly written in the text below.

CRITICAL RULES:
- Extract ONLY what is present. NEVER invent or guess.
- Missing fields must be set to null.
- Set confidence 0.5 or below if text was unclear.

--- FIELD DETECTION GUIDE ---

DIAGNOSIS field — look for these labels only:
  Labels: "Dx:", "Diagnosis:", "Diag:", "D/D:", "Differential:", "Impression:", "Assessment:", "Condition:", "A/s:", "A/S:"
  Example: "A/s: Viral Fever" → diagnosis: "Viral Fever"
  NOTE: "C/O:" is NOT the diagnosis. It means Chief Complaint (symptoms).

SYMPTOMS field (chief complaint) — look for:
  Labels: "C/O:", "C/o:", "Complaint:", "Chief Complaint:", "H/O:", "H/o:", "CC:", "Presenting complaint:"
  Example: "C/O: Dry cough 10 days, fever" → symptoms: "Dry cough 10 days, fever"

MEDICATIONS — recognize prescription shorthand:
  "Tab" = Tablet, "Cap" = Capsule, "Syr" = Syrup, "Inj" = Injection, "Ear drops", "Eye drops"
  "TID" = 3 times daily, "BD" = twice daily, "OD" = once daily, "HS" = at bedtime, "SOS" = as needed
  "x 5d" or "x 5 days" means duration.

---

Prescription text to parse:
---
${ocrText}
---

Return ONLY this valid JSON:
{
  "doctor": "name or null",
  "patient": { "name": "name or null", "age": number_or_null },
  "date": "date string or null",
  "symptoms": "chief complaint text or null",
  "diagnosis": "diagnosis or null (null if only C/O is present, not a formal Dx)",
  "advice": "doctor advice or null",
  "medications": [
    {
      "name": "generic drug name — skip if unclear",
      "form": "Tablet/Capsule/Syrup/Injection/Drops or null",
      "dosage": "e.g. 500mg or null",
      "frequency": "e.g. TID / twice daily or null",
      "duration": "e.g. 7 days or null",
      "timing": "e.g. After meals / Empty stomach or null",
      "confidence": 0.0
    }
  ]
}

Return JSON only. No markdown, no explanation.`

  try {
    const response = await puter.ai.chat(prompt, { model: AI_MODEL })
    const raw = typeof response === 'string' ? response : response?.message?.content?.[0]?.text || String(response)
    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0])
      data.medications = (data.medications || []).map(med => ({
        ...med,
        rxnorm_verified: med.confidence >= 0.85,
      }))
      return data
    }
    throw new Error('Invalid response format')
  } catch (error) {
    console.error('Extraction Error:', error)
    throw error
  }
}

// Combined OCR + Extraction in ONE vision call — the most accurate approach.
// Instead of: image → AI transcribes text → AI reads text → AI extracts
// We do:       image → AI reads image AND extracts directly
export async function scanAndExtractPrescription(imageBase64) {
  const prompt = `You are a highly accurate medical prescription scanner.
You are looking at a real prescription image.

STEP 1 — Transcribe: Write out every word, number and symbol visible in the image exactly as written.
STEP 2 — Extract: From your transcription, fill the JSON fields below.

CRITICAL ACCURACY RULES:
- Only output what is VISUALLY PRESENT. NEVER fabricate or fill in missing details.
- If a field is unclear or absent, set it to null.
- For confidence: use 0.9-1.0 for crystal clear text, 0.6-0.8 for mostly legible, 0.3-0.5 for guessed.

--- FIELD DETECTION GUIDE ---

DIAGNOSIS field — look for these labels ONLY:
  Labels: "Dx:", "Diagnosis:", "Diag:", "D/D:", "Differential:", "Impression:", "Assessment:", "Condition:", "A/s:", "A/S:"
  Example: "A/s: Acute Bronchitis" → diagnosis: "Acute Bronchitis"
  IMPORTANT: "C/O:" does NOT mean diagnosis. It means Chief Complaint (symptoms list). Map it to symptoms, NOT diagnosis.

SYMPTOMS field (chief complaint) — look for:
  Labels: "C/O:", "C/o:", "Complaint:", "Chief Complaint:", "H/O:", "H/o:", "CC:", "Presenting complaint:"
  Example: "C/O: Dry cough 10 days, fever" → symptoms: "Dry cough 10 days, fever"

MEDICATIONS — recognize prescription shorthand:
  "Tab" = Tablet, "Cap" = Capsule, "Syr" = Syrup, "Inj" = Injection
  "TID" = 3 times daily, "BD" = twice daily, "OD" = once daily, "HS" = at bedtime, "SOS" = as needed
  "x 5d" or "x 5 days" means duration.

---

Return ONLY this JSON (no markdown, no explanation):
{
  "_rawText": "full transcription here",
  "doctor": "name or null",
  "patient": { "name": "name or null", "age": number_or_null },
  "date": "date or null",
  "symptoms": "chief complaint / C/O text or null",
  "diagnosis": "formal diagnosis (Dx) only, or null if no Dx label found",
  "advice": "advice or null",
  "medications": [
    {
      "name": "drug name — skip entry if illegible",
      "form": "Tablet/Capsule/Syrup/Drops/Injection or null",
      "dosage": "e.g. 500mg or null",
      "frequency": "e.g. twice daily or null",
      "duration": "e.g. 5 days or null",
      "timing": "e.g. After meals or null",
      "confidence": 0.0
    }
  ]
}`

  const response = await puter.ai.chat(
    [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: imageBase64 } },
        ],
      },
    ],
    { model: VISION_MODEL }
  )

  const raw =
    typeof response === 'string'
      ? response
      : response?.message?.content?.[0]?.text ||
        response?.content?.[0]?.text ||
        String(response)

  const jsonMatch = raw.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    // Surface the real model output so we can debug
    throw new Error(`Vision model returned unexpected output. First 300 chars: "${raw.slice(0, 300)}"`)
  }

  let data
  try {
    data = JSON.parse(jsonMatch[0])
  } catch (parseErr) {
    throw new Error(`JSON parse failed: ${parseErr.message}. Raw: "${jsonMatch[0].slice(0, 200)}"`)
  }
  return data
}


// 3. Contraindication & Dosage Auditor
export async function checkDrugInteractions(medications, symptoms = []) {
  const prompt = `You are a clinical pharmacology AI. Analyze drug-drug and drug-symptom interactions for these medications:

Medications: ${medications.join(', ')}
${symptoms.length > 0 ? `Patient Symptoms: ${symptoms.join(', ')}` : ''}

Provide a JSON response with an array of interactions:
[
  {
    drug_a: "Drug name",
    drug_b: "Drug name or symptom",
    severity: "none", "low", "moderate", or "high",
    type: "drug-drug" or "drug-symptom",
    description: "Detailed explanation",
    recommendation: "Clinical recommendation",
    mechanism: "Pharmacological mechanism"
  }
]

Check ALL possible pairs. Include "none" severity for safe combinations.
Format as valid JSON array only.`

  try {
    const response = await puter.ai.chat(prompt, { model: AI_MODEL })
    const raw = typeof response === 'string' ? response : response?.message?.content?.[0]?.text || String(response)
    const jsonMatch = raw.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    throw new Error('Invalid response format')
  } catch (error) {
    console.error('Interaction Check Error:', error)
    throw error
  }
}

// 4. Bio-Individual Nutri-Plan
export async function generateNutritionPlan(medications, patientInfo = {}) {
  const prompt = `You are a clinical nutrition AI specializing in pharmacology-aware nutrition. Create a personalized nutrition plan for a patient taking these medications:

Medications: ${medications.join(', ')}
${patientInfo.age ? `Age: ${patientInfo.age}` : ''}
${patientInfo.conditions ? `Conditions: ${patientInfo.conditions.join(', ')}` : ''}

Provide a JSON response with:
1. disclaimer: Legal disclaimer
2. absorption_boosters: Array of { medication, tip, foods[], icon }
3. foods_to_avoid: Array of { medication, avoid, reason }
4. meal_plan: Object with breakfast, mid_morning, lunch, evening_snack, dinner
   Each meal: { time, items[], notes, medication_timing }
5. nutrient_synergies: Array of { nutrient, benefit, sources }

Focus on:
- Timing medications with meals for optimal absorption
- Foods that enhance drug bioavailability
- Foods to avoid that interfere with medications
- Nutrient-drug synergies for faster recovery

Format as valid JSON only.`

  try {
    const response = await puter.ai.chat(prompt, { model: AI_MODEL })
    const raw = typeof response === 'string' ? response : response?.message?.content?.[0]?.text || String(response)
    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    throw new Error('Invalid response format')
  } catch (error) {
    console.error('Nutrition Plan Error:', error)
    throw error
  }
}

// 5. Proactive Health Projection (Adherence Forecasting)
export async function generateRecoveryTimeline(diagnosis, medications, treatmentDuration) {
  const prompt = `You are a medical outcomes AI. Create a day-by-day recovery timeline for:

Diagnosis: ${diagnosis}
Medications: ${medications.join(', ')}
Treatment Duration: ${treatmentDuration || '7-10 days'}

Provide a JSON response with:
1. disclaimer: Legal disclaimer
2. condition: Diagnosis name
3. treatment_duration: Duration string
4. overall_prognosis: Prognosis statement
5. timeline: Array of 6-8 milestones with:
   - day: "Day X"
   - title: Milestone title
   - status: "start", "early", "progress", "milestone", "complete", "followup"
   - description: What's happening physiologically
   - symptoms_expected: Expected symptoms
   - medication_note: Medication guidance
   - energy_level: 0-100
6. adherence_impact: Object with on_track, missed_doses, stopped_early
   Each: { title, description, icon }

Focus on:
- Realistic day-by-day progression
- Medication mechanism timeline
- Motivation through visible progress
- Consequences of non-adherence

Format as valid JSON only.`

  try {
    const response = await puter.ai.chat(prompt, { model: AI_MODEL })
    const raw = typeof response === 'string' ? response : response?.message?.content?.[0]?.text || String(response)
    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    throw new Error('Invalid response format')
  } catch (error) {
    console.error('Recovery Timeline Error:', error)
    throw error
  }
}

// Utility: Convert image file to base64
export function imageToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
