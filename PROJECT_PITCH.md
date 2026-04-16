# MedSense 360: Project Pitch & Details

This document outlines the core aspects of MedSense 360, directly mapped to the project evaluation criteria.

---

## 1. Problem Understanding
**Problem:** Patients frequently struggle to decipher handwritten or overly complex medical prescriptions. Beyond just reading the text, patients face significant challenges in managing complex medication schedules, understanding dietary restrictions, and keeping track of potentially dangerous drug interactions. These issues commonly lead to medication non-adherence, adverse drug reactions, and prolonged illness.
**Use-Case Relevance:** MedSense 360 serves as a "pharmacological copilot." A patient simply uploads an image of their prescription. The application immediately decodes it, flags dangerous interactions, suggests a tailored nutrition plan to boost absorption, and visualizes a day-by-day recovery timeline to keep the patient motivated.

## 2. Solution Approach
**Feasibility:** Building a custom OCR engine for doctor handwriting is notoriously difficult and resource-heavy. By leveraging state-of-the-art Multimodal Large Language Models (LLMs) via Puter.js, we bypass the need for a heavy backend. The AI handles both the transcription and the clinical data extraction simultaneously with extremely high accuracy.
**Innovation:** Many existing apps merely digitize text. MedSense 360 goes several steps further by analyzing the *clinical context*. It separates Symptoms (C/O) from Diagnosis (Dx), cross-references medications for contraindications, and actively generates actionable insights (Nutrition and Recovery) based on verified pharmacological principles. 

## 3. Architecture / Data Flow Diagram (DFD)
**System Components:**
- **Frontend Layer:** React.js powered by Vite for rapid, responsive UI rendering.
- **State Management:** React Context API (`MedContext`) orchestrates data sharing across isolated modules.
- **AI Service Layer:** `src/services/aiService.js` acts as the bridge coordinating specific, tailored prompts between the frontend state and the LLM engine.

**Data Flow:**
1. **Input:** User uploads a prescription image or inputs symptoms.
2. **Extraction Engine:** `scanAndExtractPrescription` sends the image to GPT-4o via Puter. The AI transcribes the image and structures it into a strict JSON payload containing Patient Info, Diagnosis, Symptoms, and extracted Medications.
3. **State Distribution:** The extracted JSON updates the global Context.
4. **Module Enrichment:** 
   - *Interactions Module:* Sends medication arrays to the AI to query drug-drug conflicts.
   - *Nutri-Plan Module:* Sends the medication list to query absorption boosters and foods to avoid.
   - *Recovery Module:* Combines diagnosis, medicines, and treatment duration to generate a timeline.
5. **Output:** The UI consumes the enriched JSON and securely renders it into visual dashboards.

## 4. Tech Stack Justification
**Frontend Framework (React + Vite):** 
Chosen for unparalleled component reusability and fast Hot Module Replacement (HMR). Given the modular nature of the app (Triage, NutriPlan, Recovery), React's component-based architecture is perfect.
**AI / ML Engine (Puter.js & GLM 5.1):** 
Traditional OCR limits extraction to standard text and fails catastrophically on poor handwriting. We use a hybrid architecture: **GPT-4o** is utilized for the raw visual transduction and transcription, while the frontier-class **GLM 5.1** reasoning engine handles the complex clinical data extraction, pharmacological cross-referencing, and recovery projection. GLM 5.1's MoE (Mixture of Experts) architecture provides superior accuracy for the dense medical reasoning required in MedSense 360.
**Styling & UI:** 
Uses purely modular CSS combined with `lucide-react` for accessible, sleek, and highly communicative iconography, prioritizing performance and minimizing dependency bloat over heavy graphical frameworks.

## 5. Dataset / Inputs Plan & Presentation
**Data Sources:** 
Instead of relying on rigid, hardcoded datasets or static API databases that quickly become obsolete, MedSense 360 leverages the massive pre-trained medical knowledge synthesized within foundational models (GPT-4o/Claude). This provides up-to-date, broad pharmacological intelligence without maintaining an in-house database.
**Input Handling & Clarity:** 
The application supports multi-channel inputs to maximize accessibility: File drag-and-drop, direct Webcam/Camera capture, and manual text entry. The UI features dynamic loading states and robust error catching to clearly communicate system status to the user.
**Multilingual Handling:** 
One of the most profound benefits of utilizing foundational LLMs over static parsers is native multilingual support. The AI can effortlessly process prescriptions written in mixed languages or regional medical shorthand, translating and standardizing the output into accessible English.
**Communication & Presentation:** 
All AI outputs are aggressively formatted into strict, machine-readable JSON payloads on the backend. The frontend then presents this data using a highly intuitive "Layman's Interface"—utilizing clear color-coding (Green for Safe, Coral for Moderate/Severe risk), bold iconography, and engaging layouts (like the step-by-step Recovery Timeline) to ensure medical jargon is translated into actionable, user-friendly insights.
