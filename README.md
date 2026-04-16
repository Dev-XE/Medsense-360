# 🏥 MedSense 360

**AI-Powered Medical Intelligence Platform**

MedSense 360 is a comprehensive healthcare application that leverages GLM 5.1 AI model via Puter.js to provide intelligent medical assistance across five core features.

---

## 🎯 Core Features

### 1. 🩺 AI-Driven Differential Triage (The "Check-Up")
**What it does:** Provides differential diagnosis (DDx) based on symptoms, not a single diagnosis.

**Key Features:**
- Multi-symptom analysis with 20+ common symptoms
- Risk level assessment (Low/Moderate/High)
- 2-4 differential diagnoses with probability scores
- Follow-up questions to refine assessment
- Red flag warnings for immediate care needs
- Legal disclaimer (AI assessment, not medical diagnosis)

**AI Integration:** Uses GLM 5.1 to analyze symptom patterns and generate differential diagnoses with clinical reasoning.

---

### 2. 👁️ Multimodal Prescription Decoding (The "Vision")
**What it does:** Digitizes and interprets handwritten or typed prescriptions using OCR + AI extraction.

**Key Features:**
- Image upload or text paste support
- OCR to extract text from prescription images
- AI-powered entity extraction (medications, dosages, timing)
- RxNorm verification (simulated)
- Confidence scoring for each extracted field
- Structured medication schedule output

**AI Integration:** 
- GLM 5.1 vision capabilities for OCR
- NLP extraction for medical entities
- Pharmacological knowledge for validation

---

### 3. 🛡️ Contraindication & Dosage Auditor (The "Safety Guard")
**What it does:** Checks drug-drug and drug-symptom interactions with safety recommendations.

**Key Features:**
- Multi-medication interaction matrix
- Drug-drug interaction detection
- Drug-symptom contraindication checking
- Severity classification (None/Minor/Moderate/Severe)
- Pharmacological mechanism explanations
- Clinical recommendations for each interaction
- Visual interaction matrix

**AI Integration:** GLM 5.1 analyzes pharmacological databases to identify interactions and provide evidence-based recommendations.

---

### 4. 🥗 Bio-Individual Nutri-Plan (The "Recovery")
**What it does:** Creates pharmacology-aware nutrition plans that optimize drug absorption.

**Key Features:**
- Medication-specific food timing recommendations
- Absorption boosters (foods that enhance drug efficacy)
- Foods to avoid (interference with medications)
- Daily meal plan with medication timing
- Nutrient-drug synergies
- Probiotic recommendations during antibiotic therapy

**AI Integration:** GLM 5.1 combines pharmacokinetics knowledge with nutritional science to create personalized meal plans.

---

### 5. 📈 Proactive Health Projection (The "Motivation")
**What it does:** Generates day-by-day recovery timelines to encourage medication adherence.

**Key Features:**
- 7-14 day recovery timeline
- Daily milestones with symptom expectations
- Energy level progression (0-100%)
- Medication mechanism explanations
- Adherence impact visualization
- Progress tracking with checkboxes
- Consequences of non-adherence

**AI Integration:** GLM 5.1 models treatment response curves and generates realistic recovery projections based on diagnosis and medications.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Modern web browser
- Internet connection (for Puter.js AI API)

### Installation

1. **Clone the repository:**
```bash
git clone <repository-url>
cd medsense-360
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the development server:**
```bash
npm run dev
```

4. **Open in browser:**
Navigate to `http://localhost:5173`

---

## 🔧 Technology Stack

### Frontend
- **React 19** - UI framework
- **React Router 7** - Navigation
- **Vite 6** - Build tool
- **Lucide React** - Icon library
- **CSS3** - Styling with animations

### AI Integration
- **Puter.js** - AI SDK
- **GLM 5.1** - Large Language Model
- **Vision API** - OCR capabilities

### Architecture
- Context API for state management
- Service layer for AI operations
- Component-based architecture
- Responsive design

---

## 📁 Project Structure

```
medsense-360/
├── src/
│   ├── components/
│   │   ├── Layout.jsx          # Main layout wrapper
│   │   └── Layout.css
│   ├── context/
│   │   └── MedContext.jsx      # Global state management
│   ├── pages/
│   │   ├── Landing.jsx         # Home page
│   │   ├── Triage.jsx          # Differential diagnosis
│   │   ├── Prescription.jsx    # OCR & extraction
│   │   ├── Interactions.jsx    # Drug interaction checker
│   │   ├── NutriPlan.jsx       # Nutrition planner
│   │   └── Recovery.jsx        # Recovery timeline
│   ├── services/
│   │   └── aiService.js        # GLM 5.1 integration
│   ├── App.jsx                 # Root component
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles
├── public/
│   └── favicon.svg
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## 🤖 AI Service API

### `performDifferentialTriage(symptoms, patientInfo, additionalDetails)`
Analyzes symptoms and returns differential diagnoses.

**Parameters:**
- `symptoms`: Array of symptom strings
- `patientInfo`: Object with `{ age, gender }`
- `additionalDetails`: String with additional context

**Returns:** Object with risk level, differentials, follow-up questions, and red flags.

---

### `performOCR(imageBase64)`
Extracts text from prescription images.

**Parameters:**
- `imageBase64`: Base64-encoded image string

**Returns:** Raw OCR text string.

---

### `extractPrescriptionData(ocrText)`
Parses OCR text into structured medication data.

**Parameters:**
- `ocrText`: Raw prescription text

**Returns:** Object with doctor, patient, medications array, diagnosis, and advice.

---

### `checkDrugInteractions(medications, symptoms)`
Checks for drug-drug and drug-symptom interactions.

**Parameters:**
- `medications`: Array of medication names
- `symptoms`: Array of symptom strings (optional)

**Returns:** Array of interaction objects with severity, description, and recommendations.

---

### `generateNutritionPlan(medications, patientInfo)`
Creates pharmacology-aware meal plans.

**Parameters:**
- `medications`: Array of medication names
- `patientInfo`: Object with patient details (optional)

**Returns:** Object with absorption boosters, foods to avoid, meal plan, and nutrient synergies.

---

### `generateRecoveryTimeline(diagnosis, medications, treatmentDuration)`
Projects day-by-day recovery timeline.

**Parameters:**
- `diagnosis`: Diagnosis string
- `medications`: Array of medication names
- `treatmentDuration`: Duration string (e.g., "7-10 days")

**Returns:** Object with timeline array, adherence impact, and prognosis.

---

## 🎨 Design Features

### Visual Design
- **Glass-morphism UI** - Modern frosted glass effects
- **Gradient accents** - Vibrant color gradients
- **Smooth animations** - Fade-in, scale, and stagger effects
- **Responsive layout** - Mobile-first design
- **Dark theme** - Eye-friendly dark mode

### UX Features
- **Progressive disclosure** - Step-by-step workflows
- **Visual feedback** - Loading states and progress bars
- **Error handling** - Graceful fallbacks to mock data
- **Accessibility** - Semantic HTML and ARIA labels

---

## 🔒 Legal & Safety

### Disclaimers
All AI-generated content includes prominent disclaimers:
- "This is an AI-generated assessment and NOT a medical diagnosis"
- "Consult a healthcare professional for medical advice"
- "Individual outcomes may vary"

### Data Privacy
- No data is stored on servers
- All processing happens client-side or via Puter.js API
- No personal health information is retained

### Limitations
- AI assessments are educational tools, not medical advice
- OCR accuracy depends on image quality
- Drug interaction data is based on general pharmacology
- Recovery timelines are statistical projections

---

## 🛠️ Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Variables
No environment variables required - Puter.js handles authentication automatically.

---

## 🚧 Future Enhancements

### Planned Features
1. **Real RxNorm API Integration** - Live drug verification
2. **Multi-language Support** - Internationalization
3. **Voice Input** - Speech-to-text for symptoms
4. **PDF Export** - Download reports
5. **Medication Reminders** - Push notifications
6. **Doctor Portal** - Professional dashboard
7. **Telemedicine Integration** - Video consultations
8. **Wearable Data** - Sync with health devices

### Technical Improvements
- Offline mode with service workers
- Progressive Web App (PWA)
- Advanced caching strategies
- Real-time collaboration
- Analytics dashboard

---

## 📊 Performance

### Optimization Strategies
- Code splitting with React.lazy
- Image optimization
- CSS minification
- Tree shaking
- Lazy loading for routes

### AI Response Times
- Triage: 3-5 seconds
- OCR: 2-4 seconds
- Extraction: 3-5 seconds
- Interactions: 4-6 seconds
- Nutrition: 5-7 seconds
- Recovery: 4-6 seconds

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👥 Team

Built with ❤️ by the MedSense 360 team.

---

## 📞 Support

For questions or issues:
- Open a GitHub issue
- Contact: support@medsense360.com

---

## 🙏 Acknowledgments

- **GLM 5.1** by Zhipu AI for powerful language understanding
- **Puter.js** for seamless AI integration
- **React** community for excellent tooling
- **Lucide** for beautiful icons
- Medical professionals who provided domain expertise

---

**⚠️ Medical Disclaimer:** MedSense 360 is an educational tool and should not replace professional medical advice, diagnosis, or treatment. Always consult qualified healthcare providers for medical decisions.
