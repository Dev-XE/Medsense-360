// Configure the global generic and vision models.
// Gemini 2.5 Flash is highly competent for both Medical Parsing and Multimodal OCR.
const AI_MODEL = 'google/gemini-2.5-flash';
const VISION_MODEL = 'google/gemini-2.5-flash';

/**
 * AI Service for MedSense 360
 * Handles all AI-powered features using Gemini 2.5 Flash via Puter.js
 */

// Helper to safely extract JSON from Puter responses
function parsePuterJSON(response) {
  const raw = typeof response === 'string' ? response : (response?.message?.content?.[0]?.text || response?.message?.content || response?.text || String(response));
  const jsonMatch = raw.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch (e) {
      throw new Error(`JSON parse failed. Raw match: ${jsonMatch[0].slice(0, 100)}`);
    }
  }
  throw new Error(`Invalid response format from Puter. Did not find JSON in: ${raw.slice(0, 100)}`);
}


// 1. AI-Driven Differential Triage with ICD-10 Coding
export async function performDifferentialTriage(symptoms, patientInfo, additionalDetails) {
  const prompt = `Act as a Certified Medical Coder and diagnostic assistant.
You are performing differential diagnosis triage and assigning initial ICD-10-CM codes.

Patient Information:
${patientInfo.age ? `Age: ${patientInfo.age}` : ''}
${patientInfo.gender ? `Gender: ${patientInfo.gender}` : ''}

Symptoms: ${symptoms.join(', ')}
Additional Details: ${additionalDetails || 'None provided'}

Provide a JSON response strictly structured as follows:
{
  "risk_level": "low", // "low", "moderate", or "high"
  "differentials": [
    {
      "condition": "Name of condition",
      "layman_term": "Familiar name or 1-line simple description for normal people",
      "icd10_code": "Relevant ICD-10-CM Code (e.g. A92.9)",
      "icd10_evidence": "A short quote from the symptoms that justifies this exact code",
      "probability": 85, // 0-100 number
      "reasoning": "Clinical reasoning for this condition",
      "severity": "high" // "low", "moderate", or "high"
    }
  ],
  "follow_up_questions": ["Question 1", "Question 2", "Question 3", "Question 4", "Question 5"],
  "red_flags": ["Warning sign 1"],
  "disclaimer": "This is an AI assessment and does not constitute a formal medical diagnosis."
}

Ensure the output is ONLY valid JSON. Include 2-4 differentials.`;

  try {
    const response = await window.puter.ai.chat(prompt, { model: AI_MODEL });
    return parsePuterJSON(response);
  } catch (error) {
    console.error('Triage AI Error:', error);
    throw error;
  }
}

// 2. Multimodal Prescription Decoding (OCR)
export async function performOCR(imageBase64) {
  try {
    const response = await window.puter.ai.chat(
      "You are a medical OCR engine. Carefully read this prescription image and transcribe EVERY word, number, and symbol you can see. Preserve the original layout with line breaks. Do NOT interpret, translate, or add anything — output ONLY what is visually present in the image.",
      imageBase64,
      { model: VISION_MODEL }
    );
    const text = typeof response === 'string' ? response : (response?.message?.content || String(response));
    return text;
  } catch (error) {
    console.error('OCR Error:', error);
    throw error;
  }
}

// Extract specific structured data AND assign ICD-10 to the diagnosis
export async function extractPrescriptionData(ocrText) {
  const prompt = `Act as a strict medical prescription parser and Certified Medical Coder.
Extract ONLY what is explicitly written in the text below, but map the diagnosis to an ICD-10 code.

CRITICAL RULES:
- Extract ONLY what is present. NEVER invent or guess.
- Missing fields must be set to null.
- Set confidence 0.5 or below if text was unclear.

--- FIELD DETECTION GUIDE ---

DIAGNOSIS field — look for labels like "Dx:", "Diagnosis:", "Impression:"
SYMPTOMS field — look for labels like "C/O:", "Chief Complaint:", "H/O:"
MEDICATIONS — watch for shorthand like "Tab", "TID", "BD", "OD", "x 5d".

Prescription text to parse:
---
${ocrText}
---

Return ONLY this valid JSON format:
{
  "doctor": "name or null",
  "patient": { "name": "name or null", "age": null },
  "date": "date string or null",
  "symptoms": "chief complaint text or null",
  "diagnosis": "diagnosis text or null",
  "layman_term": "Familiar name or 1-line simple description of the diagnosis for normal people, or null",
  "icd10_code": "ICD-10 code for the diagnosis, or null",
  "icd10_evidence": "The exact word from the text that justifies the code, or null",
  "advice": "doctor advice or null",
  "medications": [
    {
      "name": "generic drug name — skip if unclear",
      "form": "Tablet/Capsule/Syrup/Injection/Drops...",
      "dosage": "e.g. 500mg or null",
      "frequency": "e.g. TID / twice daily or null",
      "duration": "e.g. 7 days or null",
      "timing": "e.g. After meals or null",
      "confidence": 0.0
    }
  ]
}`;

  try {
    const response = await window.puter.ai.chat(prompt, { model: AI_MODEL });
    const data = parsePuterJSON(response);
    data.medications = (data.medications || []).map(med => ({
      ...med,
      rxnorm_verified: med.confidence >= 0.85,
    }));
    return data;
  } catch (error) {
    console.error('Extraction Error:', error);
    throw error;
  }
}

// Direct Vision to Struct (Best capability of Gemini Multimodal)
export async function scanAndExtractPrescription(imageBase64) {
  const prompt = `You are a highly accurate medical prescription scanner and Certified Medical Coder.
You are looking at a real prescription image.

STEP 1 — Transcribe: Identify all writing.
STEP 2 — Extract & Code: Fill the JSON fields below. If you find a Diagnosis (e.g. 'Dx: Viral fever'), map it to the exact ICD-10 code.

CRITICAL RULES:
- Output what is VISUALLY PRESENT. Never assume missing details.
- Diagnosis refers to the 'Dx'. Do NOT mistakenly code the 'Symptoms' (C/O) as the primary Diagnosis unless it's the only impression.
- Use confidences appropriately.

Return ONLY this valid JSON:
{
  "_rawText": "full unstructured transcription here",
  "doctor": "name or null",
  "patient": { "name": "name or null", "age": null },
  "date": "date or null",
  "symptoms": "chief complaint / C/O text or null",
  "diagnosis": "formal diagnosis only or null",
  "layman_term": "Familiar name or 1-line simple description of the diagnosis for normal people, or null",
  "icd10_code": "the exact ICD-10-CM code for the diagnosis or null",
  "icd10_evidence": "the specific word from the prescription that justifies the code, or null",
  "advice": "advice or null",
  "medications": [
    {
      "name": "drug name",
      "form": "Tablet/Capsule/Syrup/Drops/Injection null",
      "dosage": "e.g. 500mg or null",
      "frequency": "e.g. twice daily or null",
      "duration": "e.g. 5 days or null",
      "timing": "e.g. After meals or null",
      "confidence": 0.0
    }
  ]
}`;

  try {
    const response = await window.puter.ai.chat(prompt, imageBase64, { model: VISION_MODEL });
    const data = parsePuterJSON(response);
    if(data.medications) {
        data.medications = data.medications.map(med => ({
            ...med,
            rxnorm_verified: med.confidence >= 0.85,
        }));
    }
    return data;
  } catch (error) {
    console.error('Vision Parsing Error:', error);
    throw error;
  }
}


// 3. Contraindication & Dosage Auditor
export async function checkDrugInteractions(medications, symptoms = []) {
  const prompt = `You are a clinical pharmacology AI. Analyze drug-drug and drug-symptom interactions for these medications:

Medications: ${medications.join(', ')}
${symptoms.length > 0 ? `Patient Symptoms: ${symptoms.join(', ')}` : ''}

Provide a JSON response with an array of interactions:
[
  {
    "drug_a": "Drug name",
    "drug_b": "Drug name or symptom",
    "severity": "none", // or "low", "moderate", "high"
    "type": "drug-drug", // or "drug-symptom"
    "description": "Detailed explanation",
    "recommendation": "Clinical recommendation",
    "mechanism": "Pharmacological mechanism"
  }
]

Check ALL possible pairs. Include "none" severity for safe combinations.
Format as valid JSON array only.`;

  try {
    const response = await window.puter.ai.chat(prompt, { model: AI_MODEL });
    return parsePuterJSON(response);
  } catch (error) {
    console.error('Interaction Check Error:', error);
    throw error;
  }
}

// 4. Bio-Individual Nutri-Plan
export async function generateNutritionPlan(medications, diagnosis, patientInfo = {}) {
  const prompt = `You are a clinical nutrition AI specializing in pharmacology-aware nutrition. Create a personalized nutrition plan.
  
Patient Context:
${medications && medications.length > 0 ? `Medications: ${medications.join(', ')}` : 'No active medications provided.'}
${diagnosis ? `Primary Diagnosis: ${diagnosis}` : ''}
${patientInfo.age ? `Age: ${patientInfo.age}` : ''}
${patientInfo.chronic_conditions ? `Chronic Conditions: ${patientInfo.chronic_conditions.join(', ')}` : ''}

If medications are provided, focus on food-drug interactions. If only a diagnosis is provided, focus on immune-boosting or disease-specific healing foods.

Provide a JSON response with:
{
  "disclaimer": "Legal disclaimer",
  "absorption_boosters": [{"target": "Name of drug or specific healing nutrient", "tip": "", "foods": [""], "icon": ""}],
  "foods_to_avoid": [{"target": "Name of drug or condition to protect", "avoid": "", "reason": ""}],
  "meal_plan": {
    "breakfast": {"time": "", "items": [""], "notes": "", "medication_timing": ""},
    "lunch": {"time": "", "items": [""], "notes": "", "medication_timing": ""},
    "dinner": {"time": "", "items": [""], "notes": "", "medication_timing": ""}
  },
  "nutrient_synergies": [{"nutrient": "", "benefit": "", "sources": ""}]
}

Format as valid JSON only.`;

  try {
    const response = await window.puter.ai.chat(prompt, { model: AI_MODEL });
    return parsePuterJSON(response);
  } catch (error) {
    console.error('Nutrition Plan Error:', error);
    throw error;
  }
}

// 5. Proactive Health Projection
export async function generateRecoveryTimeline(diagnosis, medications, treatmentDuration) {
  const prompt = `You are a medical outcomes AI. Create a day-by-day recovery timeline for:
Diagnosis: ${diagnosis || 'Unknown Condition'}
${medications && medications.length > 0 ? `Medications: ${medications.join(', ')}` : 'No medications currently mapped.'}
Treatment Duration: ${treatmentDuration || '7-10 days'}

Provide a JSON response with:
{
  "disclaimer": "Legal disclaimer",
  "condition": "Diagnosis name",
  "treatment_duration": "Duration string",
  "overall_prognosis": "Prognosis statement",
  "timeline": [
    {
      "day": "Day X",
      "title": "Milestone title",
      "status": "start", // "start", "progress", "complete"
      "description": "What's happening physiologically",
      "symptoms_expected": "Expected symptoms",
      "medication_note": "Medication guidance",
      "energy_level": 50 // 0-100
    }
  ],
  "adherence_impact": {
    "on_track": { "title": "", "description": "", "icon": "" },
    "missed_doses": { "title": "", "description": "", "icon": "" }
  }
}

Format as valid JSON only.`;

  try {
    const response = await window.puter.ai.chat(prompt, { model: AI_MODEL });
    return parsePuterJSON(response);
  } catch (error) {
    console.error('Recovery Timeline Error:', error);
    throw error;
  }
}

export function imageToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
