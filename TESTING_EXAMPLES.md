# 🧪 MedSense 360 - Testing Examples

Sample inputs and expected outputs for testing all features.

---

## 1. 🩺 Differential Triage Testing

### Test Case 1: Common Cold
**Input:**
- Symptoms: Fever, Headache, Cough, Runny Nose
- Age: 32
- Gender: Male
- Details: "Symptoms started 3 days ago, fever is intermittent (max 101°F)"

**Expected Output:**
- Risk Level: Low to Moderate
- Top Differential: Acute Upper Respiratory Tract Infection
- 2-3 additional differentials (Influenza, Bacterial Pharyngitis)
- Follow-up questions about duration, temperature, exposure
- Red flags about breathing difficulty

### Test Case 2: Severe Symptoms
**Input:**
- Symptoms: Chest Pain, Shortness of Breath, Dizziness, Nausea
- Age: 55
- Gender: Female
- Details: "Sudden onset 1 hour ago, pain radiating to left arm"

**Expected Output:**
- Risk Level: HIGH
- Top Differential: Acute Coronary Syndrome / Myocardial Infarction
- Immediate care recommendation
- Multiple red flags
- Emergency contact advice

### Test Case 3: Mild Symptoms
**Input:**
- Symptoms: Headache, Fatigue
- Age: 25
- Gender: Female
- Details: "Occasional headaches for past week, stress at work"

**Expected Output:**
- Risk Level: Low
- Top Differential: Tension Headache
- Lifestyle recommendations
- Minimal red flags
- Self-care suggestions

---

## 2. 👁️ Prescription Decoding Testing

### Test Case 1: Standard Prescription (Text)
**Input:**
```
Dr. Sharma M.D.
Patient: Rohan Mehta   Age: 32   Date: 14/04/2026

Rx:
1. Tab Amoxicillin 500mg — 1 tab TID x 7 days (after meals)
2. Tab Paracetamol 650mg — 1 tab SOS (for fever > 100°F)
3. Syr Ambrodil 15ml — BD x 5 days (before meals)
4. Cap Omeprazole 20mg — OD x 10 days (empty stomach, before breakfast)
5. Tab Cetirizine 10mg — OD HS x 5 days

Dx: Acute Upper Respiratory Tract Infection
Advise: Rest, fluids, follow-up in 5 days
```

**Expected Output:**
- Doctor: Dr. Sharma M.D.
- Patient: Rohan Mehta, Age 32
- Date: 14/04/2026
- Diagnosis: Acute Upper Respiratory Tract Infection
- 5 medications extracted with:
  - Name, form, dosage
  - Frequency (TID, SOS, BD, OD, OD HS)
  - Duration
  - Timing instructions
  - Confidence scores > 85%
  - RxNorm verification

### Test Case 2: Complex Prescription
**Input:**
```
Dr. Patel MBBS, MD
Patient: Sarah Johnson, 45F, 15-04-2026

Rx:
1. Tab Metformin 500mg - 1-0-1 with meals x 30 days
2. Tab Atorvastatin 10mg - 0-0-1 after dinner x 30 days
3. Tab Aspirin 75mg - 1-0-0 after breakfast x 30 days
4. Tab Ramipril 5mg - 1-0-0 before breakfast x 30 days

Dx: Type 2 Diabetes Mellitus, Hypertension, Dyslipidemia
Advise: Low carb diet, 30min walk daily, check BP weekly
```

**Expected Output:**
- Multiple chronic medications
- 1-0-1 notation decoded (morning-afternoon-evening)
- Long-term duration (30 days)
- Multiple diagnoses extracted
- Lifestyle advice captured

### Test Case 3: Pediatric Prescription
**Input:**
```
Dr. Kumar Pediatrics
Patient: Aarav Singh, 8 years, 10kg

Rx:
1. Syr Amoxicillin 125mg/5ml - 5ml TID x 5 days
2. Syr Paracetamol 120mg/5ml - 5ml QID PRN for fever
3. Syr Cetirizine 5mg/5ml - 2.5ml OD HS x 3 days

Dx: Acute Tonsillitis
Advise: Warm salt water gargle, soft diet
```

**Expected Output:**
- Pediatric dosing (mg/ml notation)
- Weight-based calculations
- PRN (as needed) instructions
- Age-appropriate medications

---

## 3. 🛡️ Interaction Checker Testing

### Test Case 1: Safe Combination
**Input:**
- Medications: Paracetamol, Cetirizine

**Expected Output:**
- 1 pair checked
- 0 issues found
- Severity: None
- Description: "No known clinically significant interaction"
- Recommendation: "Safe to co-administer"

### Test Case 2: Minor Interaction
**Input:**
- Medications: Amoxicillin, Omeprazole, Cetirizine

**Expected Output:**
- 3 pairs checked
- 1-2 minor issues
- Amoxicillin × Omeprazole: Minor (pH alteration)
- Omeprazole × Cetirizine: Minor (CYP interaction)
- Recommendations for monitoring

### Test Case 3: Moderate Interaction
**Input:**
- Medications: Warfarin, Aspirin, Ibuprofen

**Expected Output:**
- 3 pairs checked
- 2-3 moderate/severe issues
- Warfarin × Aspirin: Moderate (bleeding risk)
- Warfarin × Ibuprofen: Moderate (bleeding risk)
- Aspirin × Ibuprofen: Moderate (GI bleeding)
- Strong warnings and recommendations

### Test Case 4: Drug-Symptom Interaction
**Input:**
- Medications: Amoxicillin, Aspirin
- Symptoms: Gastric Ulcer

**Expected Output:**
- Drug-drug pairs checked
- Drug-symptom interactions identified
- Aspirin × Gastric Ulcer: Moderate to Severe
- Recommendation: Avoid NSAIDs, use alternative pain relief

---

## 4. 🥗 Nutri-Plan Testing

### Test Case 1: Antibiotic Therapy
**Input:**
- Medications: Amoxicillin, Omeprazole

**Expected Output:**
- Absorption boosters:
  - Amoxicillin: Take with water, after meals
  - Omeprazole: Empty stomach, 30 min before breakfast
- Foods to avoid:
  - Dairy within 2 hours of antibiotic
  - Alcohol with antibiotics
  - Spicy food with Omeprazole
- 5-meal plan with medication timing
- Probiotic recommendations (yogurt, fermented foods)
- Nutrient synergies (Vitamin C, Zinc)

### Test Case 2: Chronic Medications
**Input:**
- Medications: Metformin, Atorvastatin, Ramipril

**Expected Output:**
- Absorption boosters:
  - Metformin: Take with meals to reduce GI upset
  - Atorvastatin: Take in evening (cholesterol synthesis peaks at night)
  - Ramipril: Morning dose, consistent timing
- Foods to avoid:
  - Grapefruit with Atorvastatin
  - Excessive alcohol with Metformin
  - High sodium with Ramipril
- Low-carb, heart-healthy meal plan
- Fiber recommendations for blood sugar control

### Test Case 3: Multiple Medications
**Input:**
- Medications: Amoxicillin, Paracetamol, Cetirizine, Omeprazole, Vitamin D

**Expected Output:**
- Complex timing schedule
- Vitamin D with fatty meal (fat-soluble)
- Cetirizine at bedtime (drowsiness)
- Omeprazole before breakfast
- Antibiotics spaced throughout day
- Comprehensive nutrient synergies

---

## 5. 📈 Recovery Timeline Testing

### Test Case 1: Acute Infection (7-10 days)
**Input:**
- Diagnosis: Acute Upper Respiratory Tract Infection
- Medications: Amoxicillin (7 days), Omeprazole (10 days), Cetirizine (5 days)
- Duration: 7-10 days

**Expected Output:**
- 6-8 milestones (Day 1, 3, 5, 7, 10, 14)
- Energy progression: 25% → 45% → 65% → 80% → 95% → 100%
- Day 1: Treatment begins, low energy
- Day 3: Inflammation reduction, improving
- Day 5: Significant improvement, medication changes
- Day 7: Antibiotic complete, high energy
- Day 10: Full recovery
- Day 14: Follow-up
- Adherence impact scenarios (on-track, missed doses, stopped early)

### Test Case 2: Chronic Condition (30 days)
**Input:**
- Diagnosis: Type 2 Diabetes Mellitus
- Medications: Metformin (30 days)
- Duration: 30 days

**Expected Output:**
- 8-10 milestones over 30 days
- Gradual energy improvement
- Blood sugar stabilization timeline
- Lifestyle adaptation milestones
- Long-term adherence emphasis
- Monitoring recommendations (weekly blood sugar checks)

### Test Case 3: Post-Surgery Recovery (14 days)
**Input:**
- Diagnosis: Post-Appendectomy Recovery
- Medications: Antibiotics (7 days), Pain relief (5 days)
- Duration: 14 days

**Expected Output:**
- Surgical recovery milestones
- Pain management timeline
- Wound healing progression
- Activity restrictions by day
- Return to normal activities timeline
- Follow-up appointment reminders

---

## 🧪 Edge Cases & Error Handling

### Test Case 1: Empty Input
**Input:**
- Triage: No symptoms selected
- Prescription: Empty text
- Interactions: Less than 2 medications

**Expected Behavior:**
- Validation error message
- Button disabled
- User-friendly prompt to add data

### Test Case 2: Invalid Image
**Input:**
- Prescription: Upload non-image file (PDF, DOCX)

**Expected Behavior:**
- File type validation error
- Prompt to upload JPG/PNG/WEBP
- Suggest using "Paste Text" mode

### Test Case 3: AI Service Failure
**Input:**
- Any feature with network disconnected

**Expected Behavior:**
- Loading state shows
- After timeout, graceful fallback to mock data
- Console error logged
- User sees results (mock data) with no error message

### Test Case 4: Malformed AI Response
**Input:**
- AI returns non-JSON text

**Expected Behavior:**
- JSON parsing fails gracefully
- Fallback to mock data
- Console error logged
- User experience uninterrupted

---

## 📊 Performance Testing

### Test Case 1: Large Symptom List
**Input:**
- Select all 20 symptoms
- Add 5 custom symptoms

**Expected Behavior:**
- UI remains responsive
- AI processes all symptoms
- Response time < 10 seconds
- Results comprehensive

### Test Case 2: Long Prescription
**Input:**
- 10+ medications in prescription

**Expected Behavior:**
- OCR processes entire text
- All medications extracted
- Interaction matrix handles 10x10 grid
- UI scrollable and organized

### Test Case 3: Rapid Feature Switching
**Input:**
- Navigate between all 5 pages quickly
- Start multiple AI requests

**Expected Behavior:**
- No memory leaks
- Previous requests cancelled
- UI remains responsive
- No console errors

---

## ✅ Testing Checklist

### Functional Tests
- [ ] Triage with 3 symptoms
- [ ] Triage with 10+ symptoms
- [ ] Triage with custom symptoms
- [ ] Prescription image upload
- [ ] Prescription text paste
- [ ] Prescription with 5+ medications
- [ ] Interactions with 3 medications
- [ ] Interactions with 8+ medications
- [ ] Nutrition plan generation
- [ ] Recovery timeline generation
- [ ] Progress tracking (checkboxes)

### UI/UX Tests
- [ ] Mobile responsive (< 768px)
- [ ] Tablet responsive (768-1024px)
- [ ] Desktop responsive (> 1024px)
- [ ] Animations smooth
- [ ] Loading states visible
- [ ] Error messages clear
- [ ] Navigation works
- [ ] Icons render correctly

### AI Integration Tests
- [ ] Triage AI responds
- [ ] OCR extracts text
- [ ] Extraction parses entities
- [ ] Interactions analyze drugs
- [ ] Nutrition generates plan
- [ ] Recovery projects timeline
- [ ] Fallback to mock data works

### Performance Tests
- [ ] Page load < 3 seconds
- [ ] AI response < 10 seconds
- [ ] No console errors
- [ ] No memory leaks
- [ ] Smooth scrolling
- [ ] Fast navigation

---

## 🎯 Success Criteria

**All features should:**
✅ Accept valid input
✅ Show loading state
✅ Return AI-generated results
✅ Display results clearly
✅ Handle errors gracefully
✅ Fallback to mock data if needed
✅ Provide user-friendly experience

**AI responses should:**
✅ Be relevant to input
✅ Include required fields
✅ Have proper formatting
✅ Include disclaimers
✅ Provide actionable recommendations

---

## 📝 Testing Notes

### Best Practices
1. **Test incrementally** - One feature at a time
2. **Check console** - Look for errors/warnings
3. **Try edge cases** - Empty inputs, large inputs
4. **Test on mobile** - Responsive design verification
5. **Verify AI quality** - Results should be medically sound
6. **Check performance** - Response times acceptable

### Common Issues
- **Slow AI responses** - Normal, wait 5-10 seconds
- **Network errors** - Check internet connection
- **Image OCR fails** - Try text paste mode
- **Unexpected results** - AI may vary, fallback works

### Debugging Tips
```javascript
// Check AI service in console
import { performDifferentialTriage } from './services/aiService'
const result = await performDifferentialTriage(['Fever'], {}, '')
console.log(result)
```

---

**Ready to test?** Start with QUICKSTART.md and work through each feature! 🧪
