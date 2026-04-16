# 🔌 MedSense 360 API Documentation

Complete reference for the AI Service Layer powered by GLM 5.1 via Puter.js.

---

## 📚 Table of Contents

1. [Overview](#overview)
2. [AI Service Architecture](#ai-service-architecture)
3. [API Methods](#api-methods)
4. [Prompt Engineering](#prompt-engineering)
5. [Response Formats](#response-formats)
6. [Error Handling](#error-handling)
7. [Best Practices](#best-practices)

---

## Overview

The AI Service (`src/services/aiService.js`) provides a unified interface for all AI-powered features in MedSense 360. It uses GLM 5.1 through Puter.js for:

- Natural language understanding
- Medical entity extraction
- Clinical reasoning
- Pharmacological analysis
- Vision/OCR capabilities

---

## AI Service Architecture

```
┌─────────────────────────────────────────────┐
│           React Components                   │
│  (Triage, Prescription, Interactions, etc)  │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│          AI Service Layer                    │
│        (src/services/aiService.js)          │
│                                              │
│  • performDifferentialTriage()              │
│  • performOCR()                             │
│  • extractPrescriptionData()                │
│  • checkDrugInteractions()                  │
│  • generateNutritionPlan()                  │
│  • generateRecoveryTimeline()               │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│            Puter.js SDK                      │
│         (puter.ai.chat)                     │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│          GLM 5.1 Model                       │
│      (Zhipu AI Infrastructure)              │
└─────────────────────────────────────────────┘
```

---

## API Methods

### 1. performDifferentialTriage()

Analyzes patient symptoms and generates differential diagnoses.

#### Signature
```javascript
async function performDifferentialTriage(
  symptoms: string[],
  patientInfo: { age?: string, gender?: string },
  additionalDetails: string
): Promise<TriageResult>
```

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `symptoms` | `string[]` | Yes | Array of symptom strings (e.g., ["Fever", "Cough"]) |
| `patientInfo` | `object` | Yes | Patient demographics |
| `patientInfo.age` | `string` | No | Patient age |
| `patientInfo.gender` | `string` | No | Patient gender |
| `additionalDetails` | `string` | No | Additional context (onset, duration, etc.) |

#### Return Type: TriageResult

```typescript
interface TriageResult {
  risk_level: 'low' | 'moderate' | 'high'
  disclaimer: string
  differentials: Differential[]
  follow_up_questions: string[]
  red_flags: string[]
}

interface Differential {
  condition: string
  probability: number  // 0-100
  reasoning: string
  severity: 'low' | 'moderate' | 'high'
}
```

#### Example Usage

```javascript
import { performDifferentialTriage } from './services/aiService'

const result = await performDifferentialTriage(
  ['Fever', 'Headache', 'Cough'],
  { age: '32', gender: 'male' },
  'Symptoms started 3 days ago, fever is intermittent'
)

console.log(result.risk_level)  // 'moderate'
console.log(result.differentials[0].condition)  // 'Acute Upper Respiratory Tract Infection'
```

#### Error Handling

```javascript
try {
  const result = await performDifferentialTriage(symptoms, patientInfo, details)
} catch (error) {
  console.error('Triage failed:', error)
  // Fallback to mock data or show error message
}
```

---

### 2. performOCR()

Extracts text from prescription images using vision AI.

#### Signature
```javascript
async function performOCR(imageBase64: string): Promise<string>
```

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `imageBase64` | `string` | Yes | Base64-encoded image data (with data URI prefix) |

#### Return Type
`string` - Raw extracted text with preserved formatting

#### Example Usage

```javascript
import { performOCR, imageToBase64 } from './services/aiService'

// Convert file to base64
const file = event.target.files[0]
const base64 = await imageToBase64(file)

// Perform OCR
const text = await performOCR(base64)
console.log(text)
// Output:
// Dr. Sharma M.D.
// Patient: Rohan Mehta   Age: 32
// Rx:
// 1. Tab Amoxicillin 500mg — 1 tab TID x 7 days
// ...
```

#### Supported Image Formats
- JPEG (.jpg, .jpeg)
- PNG (.png)
- WebP (.webp)

#### Image Requirements
- Max size: 10MB
- Min resolution: 640x480
- Clear, well-lit prescription
- Text should be legible

---

### 3. extractPrescriptionData()

Parses OCR text into structured medication data.

#### Signature
```javascript
async function extractPrescriptionData(ocrText: string): Promise<PrescriptionData>
```

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `ocrText` | `string` | Yes | Raw prescription text from OCR |

#### Return Type: PrescriptionData

```typescript
interface PrescriptionData {
  doctor: string
  patient: {
    name: string
    age: number
  }
  date: string
  diagnosis: string
  advice: string
  medications: Medication[]
}

interface Medication {
  name: string
  form: string  // 'Tablet', 'Capsule', 'Syrup', etc.
  dosage: string  // '500mg', '10ml', etc.
  frequency: string  // '3 times daily (TID)', 'Once daily (OD)', etc.
  duration: string  // '7 days', '2 weeks', etc.
  timing: string  // 'After meals', 'Before breakfast', etc.
  confidence: number  // 0.0-1.0
  rxnorm_verified: boolean
  rxcui: string  // RxNorm Concept Unique Identifier
}
```

#### Example Usage

```javascript
import { extractPrescriptionData } from './services/aiService'

const data = await extractPrescriptionData(ocrText)

console.log(data.doctor)  // 'Dr. Sharma M.D.'
console.log(data.medications[0])
// {
//   name: 'Amoxicillin',
//   form: 'Tablet',
//   dosage: '500mg',
//   frequency: '3 times daily (TID)',
//   duration: '7 days',
//   timing: 'After meals',
//   confidence: 0.95,
//   rxnorm_verified: true,
//   rxcui: '723'
// }
```

---

### 4. checkDrugInteractions()

Analyzes drug-drug and drug-symptom interactions.

#### Signature
```javascript
async function checkDrugInteractions(
  medications: string[],
  symptoms?: string[]
): Promise<Interaction[]>
```

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `medications` | `string[]` | Yes | Array of medication names |
| `symptoms` | `string[]` | No | Array of patient symptoms for drug-symptom checks |

#### Return Type: Interaction[]

```typescript
interface Interaction {
  drug_a: string
  drug_b: string  // Can be another drug or a symptom
  severity: 'none' | 'low' | 'moderate' | 'high'
  type: 'drug-drug' | 'drug-symptom'
  description: string
  recommendation: string
  mechanism: string
}
```

#### Example Usage

```javascript
import { checkDrugInteractions } from './services/aiService'

const interactions = await checkDrugInteractions(
  ['Amoxicillin', 'Omeprazole', 'Cetirizine'],
  ['Gastric Ulcer']
)

interactions.forEach(interaction => {
  console.log(`${interaction.drug_a} × ${interaction.drug_b}`)
  console.log(`Severity: ${interaction.severity}`)
  console.log(`Recommendation: ${interaction.recommendation}`)
})
```

#### Severity Levels

| Level | Description | Action Required |
|-------|-------------|-----------------|
| `none` | No clinically significant interaction | Safe to co-administer |
| `low` | Minor interaction, usually not clinically relevant | Monitor for side effects |
| `moderate` | May require dosage adjustment or monitoring | Consult healthcare provider |
| `high` | Serious interaction, contraindicated | Avoid combination, seek alternatives |

---

### 5. generateNutritionPlan()

Creates pharmacology-aware meal plans.

#### Signature
```javascript
async function generateNutritionPlan(
  medications: string[],
  patientInfo?: object
): Promise<NutritionPlan>
```

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `medications` | `string[]` | Yes | Array of medication names |
| `patientInfo` | `object` | No | Patient details (age, conditions, etc.) |

#### Return Type: NutritionPlan

```typescript
interface NutritionPlan {
  disclaimer: string
  absorption_boosters: AbsorptionBooster[]
  foods_to_avoid: FoodAvoidance[]
  meal_plan: MealPlan
  nutrient_synergies: NutrientSynergy[]
}

interface AbsorptionBooster {
  medication: string
  tip: string
  foods: string[]
  icon: string
}

interface FoodAvoidance {
  medication: string
  avoid: string
  reason: string
}

interface MealPlan {
  breakfast: Meal
  mid_morning: Meal
  lunch: Meal
  evening_snack: Meal
  dinner: Meal
}

interface Meal {
  time: string
  items: string[]
  notes: string
  medication_timing: string
}

interface NutrientSynergy {
  nutrient: string
  benefit: string
  sources: string
}
```

#### Example Usage

```javascript
import { generateNutritionPlan } from './services/aiService'

const plan = await generateNutritionPlan(
  ['Amoxicillin', 'Omeprazole'],
  { age: 32, conditions: ['URTI'] }
)

console.log(plan.meal_plan.breakfast)
// {
//   time: '8:00 AM',
//   items: ['Oatmeal with banana', 'Boiled eggs', 'Turmeric milk'],
//   notes: 'Take Omeprazole 30 min before this meal',
//   medication_timing: 'Omeprazole (7:30 AM, empty stomach)'
// }
```

---

### 6. generateRecoveryTimeline()

Projects day-by-day recovery timeline.

#### Signature
```javascript
async function generateRecoveryTimeline(
  diagnosis: string,
  medications: string[],
  treatmentDuration: string
): Promise<RecoveryTimeline>
```

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `diagnosis` | `string` | Yes | Medical diagnosis |
| `medications` | `string[]` | Yes | Array of medication names |
| `treatmentDuration` | `string` | Yes | Duration (e.g., '7-10 days') |

#### Return Type: RecoveryTimeline

```typescript
interface RecoveryTimeline {
  disclaimer: string
  condition: string
  treatment_duration: string
  overall_prognosis: string
  timeline: TimelineEvent[]
  adherence_impact: AdherenceImpact
}

interface TimelineEvent {
  day: string  // 'Day 1', 'Day 3', etc.
  title: string
  status: 'start' | 'early' | 'progress' | 'milestone' | 'complete' | 'followup'
  description: string
  symptoms_expected: string
  medication_note: string
  energy_level: number  // 0-100
}

interface AdherenceImpact {
  on_track: { title: string, description: string, icon: string }
  missed_doses: { title: string, description: string, icon: string }
  stopped_early: { title: string, description: string, icon: string }
}
```

#### Example Usage

```javascript
import { generateRecoveryTimeline } from './services/aiService'

const timeline = await generateRecoveryTimeline(
  'Acute Upper Respiratory Tract Infection',
  ['Amoxicillin', 'Omeprazole', 'Cetirizine'],
  '7-10 days'
)

timeline.timeline.forEach(event => {
  console.log(`${event.day}: ${event.title}`)
  console.log(`Energy: ${event.energy_level}%`)
  console.log(`Expected: ${event.symptoms_expected}`)
})
```

---

### 7. imageToBase64()

Utility function to convert image files to base64.

#### Signature
```javascript
function imageToBase64(file: File): Promise<string>
```

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `file` | `File` | Yes | Image file object from input |

#### Return Type
`Promise<string>` - Base64-encoded image with data URI prefix

#### Example Usage

```javascript
import { imageToBase64 } from './services/aiService'

const fileInput = document.getElementById('file-input')
fileInput.addEventListener('change', async (e) => {
  const file = e.target.files[0]
  const base64 = await imageToBase64(file)
  console.log(base64)  // 'data:image/jpeg;base64,/9j/4AAQSkZJRg...'
})
```

---

## Prompt Engineering

### Principles

All AI prompts in MedSense 360 follow these principles:

1. **Clear Role Definition**
   ```
   "You are a medical AI assistant performing differential diagnosis triage."
   ```

2. **Explicit Output Format**
   ```
   "Provide a JSON response with: ..."
   "Format as valid JSON only."
   ```

3. **Legal Disclaimers**
   ```
   "IMPORTANT: You are NOT diagnosing - you are providing a differential diagnosis list."
   ```

4. **Structured Input**
   ```
   Patient Information:
   Age: 32
   Gender: Male
   Symptoms: Fever, Cough, Headache
   ```

5. **Specific Instructions**
   ```
   "Provide 2-4 possible conditions with probability scores 0-100"
   ```

### Example Prompt Template

```javascript
const prompt = `You are a [ROLE].

[INPUT DATA]
${formatInputData(data)}

Provide a JSON response with:
1. [FIELD_1]: [DESCRIPTION]
2. [FIELD_2]: [DESCRIPTION]
...

[SPECIFIC INSTRUCTIONS]

Format as valid JSON only.`
```

---

## Response Formats

### JSON Parsing Strategy

All AI responses are parsed using regex to extract JSON:

```javascript
const response = await puter.ai.chat(prompt, { model: AI_MODEL })
const jsonMatch = response.match(/\{[\s\S]*\}/)  // or /\[[\s\S]*\]/
if (jsonMatch) {
  return JSON.parse(jsonMatch[0])
}
throw new Error('Invalid response format')
```

### Why Regex Parsing?

GLM 5.1 may include explanatory text before/after JSON. Regex ensures we extract only the JSON portion.

### Handling Arrays vs Objects

- **Single object**: Use `/\{[\s\S]*\}/`
- **Array**: Use `/\[[\s\S]*\]/`

---

## Error Handling

### Error Types

1. **Network Errors**
   - No internet connection
   - Puter.js service down
   - Timeout

2. **Parsing Errors**
   - Invalid JSON response
   - Missing required fields
   - Unexpected format

3. **Validation Errors**
   - Empty input
   - Invalid parameters
   - Unsupported file types

### Error Handling Pattern

```javascript
try {
  const response = await puter.ai.chat(prompt, { model: AI_MODEL })
  const jsonMatch = response.match(/\{[\s\S]*\}/)
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0])
  }
  throw new Error('Invalid response format')
} catch (error) {
  console.error('AI Error:', error)
  throw error  // Re-throw for component to handle
}
```

### Component-Level Fallback

```javascript
try {
  const result = await performDifferentialTriage(...)
  setResult(result)
} catch (error) {
  console.error('Triage failed:', error)
  // Fallback to mock data
  setResult(MOCK_TRIAGE)
}
```

---

## Best Practices

### 1. Input Validation

Always validate inputs before calling AI:

```javascript
if (!symptoms || symptoms.length === 0) {
  throw new Error('Symptoms are required')
}

if (!medications || medications.length < 2) {
  throw new Error('At least 2 medications required for interaction check')
}
```

### 2. Loading States

Show loading indicators during AI calls:

```javascript
const [loading, setLoading] = useState(false)

const handleAnalyze = async () => {
  setLoading(true)
  try {
    const result = await performDifferentialTriage(...)
    setResult(result)
  } finally {
    setLoading(false)
  }
}
```

### 3. Timeout Handling

Implement timeouts for long-running requests:

```javascript
const timeoutPromise = new Promise((_, reject) =>
  setTimeout(() => reject(new Error('Request timeout')), 30000)
)

const result = await Promise.race([
  performDifferentialTriage(...),
  timeoutPromise
])
```

### 4. Caching

Cache AI responses to reduce API calls:

```javascript
const cache = new Map()

async function cachedPerformTriage(symptoms, patientInfo, details) {
  const key = JSON.stringify({ symptoms, patientInfo, details })
  
  if (cache.has(key)) {
    return cache.get(key)
  }
  
  const result = await performDifferentialTriage(symptoms, patientInfo, details)
  cache.set(key, result)
  
  return result
}
```

### 5. Rate Limiting

Implement rate limiting to avoid overwhelming the API:

```javascript
let lastRequestTime = 0
const MIN_REQUEST_INTERVAL = 1000  // 1 second

async function rateLimitedRequest(fn) {
  const now = Date.now()
  const timeSinceLastRequest = now - lastRequestTime
  
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await new Promise(resolve =>
      setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest)
    )
  }
  
  lastRequestTime = Date.now()
  return fn()
}
```

### 6. Retry Logic

Implement exponential backoff for failed requests:

```javascript
async function retryWithBackoff(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn()
    } catch (error) {
      if (i === maxRetries - 1) throw error
      await new Promise(resolve => setTimeout(resolve, 2 ** i * 1000))
    }
  }
}
```

---

## Performance Metrics

### Average Response Times

| Function | Avg Time | Max Time |
|----------|----------|----------|
| `performDifferentialTriage()` | 3-5s | 10s |
| `performOCR()` | 2-4s | 8s |
| `extractPrescriptionData()` | 3-5s | 10s |
| `checkDrugInteractions()` | 4-6s | 12s |
| `generateNutritionPlan()` | 5-7s | 15s |
| `generateRecoveryTimeline()` | 4-6s | 12s |

### Optimization Tips

1. **Reduce prompt length** - Shorter prompts = faster responses
2. **Batch requests** - Combine multiple operations when possible
3. **Use streaming** - Stream responses for better UX (future enhancement)
4. **Implement caching** - Cache frequent queries

---

## Future Enhancements

### Planned Features

1. **Streaming Responses**
   ```javascript
   const stream = await puter.ai.chatStream(prompt, { model: AI_MODEL })
   for await (const chunk of stream) {
     updateUI(chunk)
   }
   ```

2. **Multi-Model Support**
   ```javascript
   const models = {
     triage: 'glm-5.1',
     ocr: 'gpt-4-vision',
     interactions: 'claude-3'
   }
   ```

3. **Confidence Scoring**
   ```javascript
   interface AIResponse {
     data: any
     confidence: number
     model_version: string
     processing_time: number
   }
   ```

4. **A/B Testing**
   ```javascript
   const result = await performTriageWithABTest(symptoms, {
     modelA: 'glm-5.1',
     modelB: 'gpt-4'
   })
   ```

---

## Conclusion

The MedSense 360 AI Service provides a robust, type-safe interface for integrating GLM 5.1 capabilities into healthcare applications. Follow the best practices and error handling patterns to ensure reliable, performant AI-powered features.

For questions or contributions, see the main README.md.
