# MedSense-360 Systems Architecture

MedSense-360 is a modern, single-page web application (SPA) built to decode medical prescriptions, triage symptoms, and generate pharmacology-aware nutrition and recovery plans natively in the browser. 

This document outlines the high-level architecture, module interactions, and the backend data flow.

## 1. Core Technology Stack

- **Frontend Framework:** React 18 + Vite
- **Styling:** Vanilla CSS with custom CSS variables (Design System) and Lucide React (Icons)
- **State Management:** React Context API (`MedContext.jsx`)
- **Backend & Auth:** Supabase (PostgreSQL Database, Row Level Security, Auth)
- **AI Infrastructure:** Gemini 2.5 Flash / Gemini Multimodal (Routed securely via `Puter.js`)
- **Routing:** React Router v6 (Protected Routes via declarative Guards)

## 2. Infrastructure Tiers

### Presentation Tier (UI)
Constructed entirely in React, emphasizing glass-morphism aesthetics and responsive layouts. The routing strictly evaluates user state before rendering components, utilizing `ProtectedRoute` wrappers to prevent unauthorized access to clinical modules.

### Logic & Global Memory Tier (`MedContext`)
The `MedContext.jsx` acts as the vascular system of the application. It holds temporary session data (`prescriptionData`, `triageData`) so that interconnected features (like the Nutri-Plan) do not need to re-scan physical images. It also holds the user's `auth` state persistently.

### AI Processing Tier (`aiService.js`)
This is the central logic hub for all medical operations. It wraps the `Puter.js` API, abstracting away network requests and prompt-engineering. It communicates directly with Google's Gemini 2.5 models to execute Multimodal OCR, ICD-10 coding, interaction auditing, and dietary planning. 

### Database Tier (Supabase)
Stores the `profiles` and relational `prescription_history`. It is secured via **Row Level Security (RLS)** to guarantee users can only execute CRUD operations on `user_id` rows matching their cryptographic JWT token.

---

## 3. Module Overview

1. **Auth Module:** Handled entirely by Supabase. Email/Password confirmation workflows.
2. **Prescription Decoder:** Takes Image Base64 strings or plaintext and feeds it to Gemini Multimodal. Extracted arrays are validated (RxNorm mock-validation) and saved directly to Supabase History.
3. **Differential Triage:** Symptom checker mapping directly to universal ICD-10 billing codes.
4. **Drug Interactions:** Cross-references active medications arrays against themselves and user symptoms to flag dangerous contraindications.
5. **Recovery & Nutri-Plan:** Uses data aggregation. Users select multiple previous prescriptions from Supabase, the arrays are logically combined, and the AI produces a unified master plan covering complex multi-disease vectors.

---

## 4. Application Workflow Diagram

The following block diagram visualizes the flow of data across the systems, from initial authentication to advanced AI generation.

```mermaid
flowchart TD
    %% Styling
    classDef client fill:#1e1e2f,stroke:#4a4a6a,color:#fff
    classDef auth fill:#1b112c,stroke:#8b5cf6,color:#fff
    classDef ai fill:#0f172a,stroke:#0ea5e9,color:#fff
    classDef data fill:#064e3b,stroke:#10b981,color:#fff
    classDef module fill:#334155,stroke:#94a3b8,color:#fff

    %% Entry Point
    User([User Connects]) ---> AppRouter{React Router}
    
    %% Auth Flow
    AppRouter --"No Auth"--> AuthPage[Auth / Landing Page]
    AuthPage <-->|JWT Tokens| SupabaseAuth[(Supabase Auth)]
    AuthPage --"Login Success"--> AppRouter
    
    %% Main Application
    AppRouter --"Verified Session"--> MedContext[[Global MedContext Memory]]
    
    %% Modules
    MedContext --> PrescriptionMod[Prescription Decoder]:::module
    MedContext --> TriageMod[Differential Triage]:::module
    MedContext --> InteractionsMod[Drug Interactions]:::module
    
    %% Data Inputs
    PrescriptionMod --"Image Base64 / Text"--> AI_Vision{Puter.js / Gemini 2.5}:::ai
    TriageMod --"Symptom Strings"--> AI_Text{Puter.js / Gemini 2.5}:::ai
    
    %% AI Processing
    AI_Vision --"JSON: Meds, ICD-10, Dx"--> Validation[RxNorm Validation]
    AI_Text --"JSON: Differentials, ICD-10"--> MedContext
    
    %% Saving History
    Validation --> MedContext
    Validation --"Save Archive"--> SupabaseDB[(Supabase PostgreSQL)]:::data
    
    %% Downstream Analytics
    MedContext -.->|Active Session Data| GeneratorHub((Compound AI Hub))
    SupabaseDB -.->|Fetch Historical Archives| DownstreamHistory[User Selects Past History]
    DownstreamHistory --> GeneratorHub
    
    %% Output Modules
    GeneratorHub --> NutriPlan[Nutri-Plan Engine]:::module
    GeneratorHub --> Recovery[Recovery Timeline]:::module
    
    NutriPlan --> AI_Text
    Recovery --> AI_Text
    
    %% Final Result
    AI_Text --> Output([Personalized UI Dashboards])
```
