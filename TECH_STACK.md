# MedSense-360 Technology Stack

MedSense-360 is built using modern, lightning-fast web technologies designed to prioritize performance, security, and cutting-edge artificial intelligence integration without the overhead of heavy backend servers.

Here is an exhaustive breakdown of the complete technology stack used in this project.

---

## 💻 Frontend Construction

### 1. React 18 (Core Library)
The entire application is a Single Page Application (SPA) built natively in React. 
- **Hooks & Functional Components**: Utilizes modern React paradigms (`useState`, `useEffect`, `useRef`).
- **Global State Management**: Powered natively by the **React Context API** (`MedContext.jsx`), avoiding heavy state libraries like Redux.

### 2. Vite (Build Tool & Bundler)
Replaces Create React App (CRA) or Webpack.
- Provides instantaneous Hot Module Replacement (HMR) during local development.
- Compiles the final production code into highly optimized, minified static HTML/JS/CSS bundles that load in milliseconds.

### 3. React Router v6
Handles all navigation seamlessly on the client-side without reloading the browser window.
- Utilizes declarative routing (e.g., `<Route path="/nutrition" element={<NutriPlan />} />`).
- Manages security via **Protected Route Guards** that intercept unauthenticated traffic and route them to the login sequence.

---

## 🎨 UI & Design System

### 4. Vanilla CSS3 with Custom Variables
No heavy styling frameworks (like Tailwind or Bootstrap) were used. 
- **CSS Variables & Tokens**: Enables the sleek, dark-mode medical aesthetic globally.
- **Glass-morphism**: Utilizes advanced `backdrop-filter` rendering to create the frosted glass panes matching the UX of premium medical dashboards.
- **Micro-animations**: GSAP/Framer-motion were avoided in favor of hyper-performant CSS `@keyframes` animations for fades and element scaling.

### 5. Lucide React (Iconography)
A beautiful, highly customizable open-source SVG icon library used extensively across the dashboards (e.g., `Pill`, `TrendingUp`, `Heart`, `ShieldCheck`).

---

## 🧠 Artificial Intelligence Tier

### 6. Google Gemini 2.5 Flash & Multimodal
The absolute bleeding edge of Google's foundational AI models.
- **Vision/Multimodal Engine**: Used to visually 'look' at uploaded prescription images, read the handwriting, and extract data parameters.
- **LLM Engine**: Powers the Differential Triage, interaction auditing, and pharmacology-aware nutrition generation.

### 7. Puter.js
A powerful cloud OS API wrapper used to completely bypass traditional backend AI setup.
- **Why it’s used**: Instead of building a custom Node/Express server and securely managing Google API keys in the backend, `window.puter.ai.chat` allows us to securely invoke Gemini 2.5 natively from the browser using Puter's secure routing infrastructure.

---

## 🗄️ Backend, Database, & Security

### 8. Supabase (The Backend-as-a-Service)
The open-source alternative to Firebase. It acts as our entire backend ecosystem.
- **PostgreSQL Database**: Stores all our relational data (Profiles and Prescription Histories).
- **Supabase Auth**: Manages cryptographic JWT (JSON Web Tokens) to handle User Signups, Logouts, and secure session management.
- **Row Level Security (RLS)**: Enforces military-grade database security natively in the Postgres layer. It ensures that even if a hacker accessed the REST endpoints, they cannot fetch the prescription history of another user because the PostgreSQL engine explicitly checks their JWT signature first.

---

## ⚙️ Development Environment

- **Node.js Environment**: The local runtime for package execution.
- **NPM (Node Package Manager)**: Used for managing dependencies and executing build scripts.
- **Git & GitHub**: Distributed version control and source code hosting. `dotenv` configurations natively hide `.env` secrets via `.gitignore`.
