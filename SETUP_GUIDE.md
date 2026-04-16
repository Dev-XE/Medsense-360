# 🚀 MedSense 360 Setup Guide

Complete guide to set up and run MedSense 360 with GLM 5.1 AI integration.

---

## 📋 Prerequisites

### Required Software
1. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Verify: `node --version`

2. **npm** (comes with Node.js)
   - Verify: `npm --version`

3. **Git** (optional, for cloning)
   - Download from: https://git-scm.com/

4. **Modern Web Browser**
   - Chrome, Firefox, Safari, or Edge (latest version)

---

## 🔧 Installation Steps

### Step 1: Get the Code

**Option A: Clone from Git**
```bash
git clone <repository-url>
cd medsense-360
```

**Option B: Download ZIP**
1. Download the project ZIP file
2. Extract to a folder
3. Open terminal in that folder

---

### Step 2: Install Dependencies

```bash
npm install
```

This will install:
- React 19.0.0
- React Router 7.1.0
- Puter.js (AI SDK)
- Lucide React (icons)
- Vite 6.0.0 (build tool)

**Expected output:**
```
added 74 packages, and audited 75 packages in 5s
found 0 vulnerabilities
```

---

### Step 3: Verify Installation

Check that all dependencies are installed:
```bash
npm list --depth=0
```

You should see:
```
medsense-360@1.0.0
├── lucide-react@0.460.0
├── puter@latest
├── react@19.0.0
├── react-dom@19.0.0
└── react-router-dom@7.1.0
```

---

## 🤖 Puter.js & GLM 5.1 Configuration

### About Puter.js
Puter.js is an AI SDK that provides access to multiple AI models including GLM 5.1. It handles:
- API authentication
- Model selection
- Request/response formatting
- Error handling

### No API Key Required!
Puter.js handles authentication automatically. You don't need to:
- Sign up for API keys
- Configure environment variables
- Set up billing

### How It Works
1. Puter.js is imported in `src/services/aiService.js`
2. AI calls use `puter.ai.chat()` method
3. Model is specified as `'glm-5.1'`
4. Requests are sent to Puter's infrastructure
5. Responses are parsed and returned

### Code Example
```javascript
import puter from 'puter'

const response = await puter.ai.chat(prompt, {
  model: 'glm-5.1'
})
```

---

## 🏃 Running the Application

### Development Mode

```bash
npm run dev
```

**Expected output:**
```
  VITE v6.0.0  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

### Access the App
1. Open browser
2. Navigate to: `http://localhost:5173`
3. You should see the MedSense 360 landing page

---

## 🧪 Testing the Features

### 1. Test Differential Triage
1. Click "Start Triage" from landing page
2. Select symptoms: Fever, Headache, Cough
3. Enter age: 32, gender: Male
4. Add details: "Symptoms started 3 days ago"
5. Click "Run Differential Analysis"
6. Wait 3-5 seconds for AI response
7. Review differential diagnoses

**Expected Result:**
- Risk level assessment
- 2-4 differential diagnoses with probabilities
- Follow-up questions
- Red flag warnings

---

### 2. Test Prescription Decoder
1. Navigate to "Prescription" page
2. **Option A: Upload Image**
   - Click dropzone
   - Select a prescription image
   - Click "Start OCR Scan"
   
3. **Option B: Paste Text**
   - Click "Paste Text" tab
   - Paste prescription text
   - Click "Process Text"

4. Wait for 3-step process:
   - OCR Scan (2-4 seconds)
   - AI Extraction (3-5 seconds)
   - Drug Validation (1 second)

**Expected Result:**
- Raw OCR text displayed
- Structured medication list
- Dosage, frequency, timing extracted
- RxNorm verification badges

---

### 3. Test Interaction Checker
1. Navigate to "Interactions" page
2. Medications should auto-populate from prescription
3. Or manually add: Amoxicillin, Omeprazole, Cetirizine
4. Click "Run Interaction Check"
5. Wait 4-6 seconds

**Expected Result:**
- Interaction matrix visualization
- Detailed interaction cards
- Severity classifications
- Clinical recommendations

---

### 4. Test Nutri-Plan
1. Navigate to "Nutrition" page
2. Click "Generate Nutri-Plan"
3. Wait 5-7 seconds

**Expected Result:**
- Absorption boosters for each medication
- Foods to avoid
- Daily meal plan (5 meals)
- Medication timing with meals
- Nutrient-drug synergies

---

### 5. Test Recovery Timeline
1. Navigate to "Recovery" page
2. Click "Project Recovery"
3. Wait 4-6 seconds

**Expected Result:**
- 7-14 day timeline
- Daily milestones with descriptions
- Energy level progression
- Adherence impact scenarios
- Interactive checkboxes

---

## 🐛 Troubleshooting

### Issue: "Cannot find module 'puter'"
**Solution:**
```bash
npm install puter
```

---

### Issue: AI requests fail with network error
**Possible Causes:**
1. No internet connection
2. Firewall blocking requests
3. Puter.js service temporarily down

**Solution:**
- Check internet connection
- Try again in a few minutes
- App will fallback to mock data automatically

---

### Issue: OCR not working with images
**Possible Causes:**
1. Image format not supported
2. Image too large
3. Poor image quality

**Solution:**
- Use JPG, PNG, or WEBP format
- Resize image to < 5MB
- Ensure prescription is clearly visible
- Try "Paste Text" mode instead

---

### Issue: Port 5173 already in use
**Solution:**
```bash
# Kill process on port 5173
npx kill-port 5173

# Or use different port
npm run dev -- --port 3000
```

---

### Issue: Slow AI responses
**Possible Causes:**
1. Slow internet connection
2. Complex prompts
3. High server load

**Solution:**
- Wait patiently (responses can take 5-10 seconds)
- Check internet speed
- Try during off-peak hours

---

## 🔍 Verifying AI Integration

### Check AI Service File
```bash
cat src/services/aiService.js
```

Should contain:
```javascript
import puter from 'puter'
const AI_MODEL = 'glm-5.1'
```

### Test AI Call in Browser Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Paste:
```javascript
import('puter').then(async ({ default: puter }) => {
  const response = await puter.ai.chat('Hello, GLM 5.1!', { model: 'glm-5.1' })
  console.log(response)
})
```
4. Press Enter
5. Should see AI response in console

---

## 📦 Building for Production

### Create Production Build
```bash
npm run build
```

**Output:**
```
vite v6.0.0 building for production...
✓ 150 modules transformed.
dist/index.html                   0.50 kB
dist/assets/index-abc123.css     15.20 kB
dist/assets/index-xyz789.js     180.50 kB
✓ built in 3.45s
```

### Preview Production Build
```bash
npm run preview
```

Access at: `http://localhost:4173`

### Deploy to Hosting
Upload `dist/` folder to:
- Vercel
- Netlify
- GitHub Pages
- AWS S3
- Any static hosting service

---

## 🔐 Security Considerations

### API Security
- Puter.js handles authentication
- No API keys in code
- Requests are proxied through Puter infrastructure

### Data Privacy
- No data stored on servers
- All processing is ephemeral
- No personal health information retained

### HTTPS Required
- Use HTTPS in production
- Browsers may block AI requests over HTTP

---

## 📊 Performance Optimization

### Development Mode
- Hot Module Replacement (HMR) enabled
- Source maps for debugging
- Unminified code

### Production Mode
- Code minification
- Tree shaking
- CSS optimization
- Asset compression

### AI Response Caching
Currently not implemented. Future enhancement:
```javascript
// Cache AI responses for 1 hour
const cache = new Map()
const cacheKey = JSON.stringify({ prompt, model })
if (cache.has(cacheKey)) {
  return cache.get(cacheKey)
}
```

---

## 🎓 Learning Resources

### Puter.js Documentation
- Official Docs: https://docs.puter.com
- GitHub: https://github.com/HeyPuter/puter
- Examples: https://github.com/HeyPuter/puter/tree/main/examples

### GLM 5.1 Model
- Model Card: https://huggingface.co/THUDM/glm-5-1
- Research Paper: https://arxiv.org/abs/2406.12793
- Capabilities: Text generation, vision, reasoning

### React Resources
- React Docs: https://react.dev
- React Router: https://reactrouter.com
- Vite: https://vitejs.dev

---

## 🆘 Getting Help

### Common Questions

**Q: Do I need to pay for API usage?**
A: Puter.js provides free tier access. Check their pricing for production use.

**Q: Can I use a different AI model?**
A: Yes! Change `AI_MODEL` in `src/services/aiService.js` to any Puter-supported model.

**Q: How do I add more symptoms to Triage?**
A: Edit `COMMON_SYMPTOMS` array in `src/pages/Triage.jsx`.

**Q: Can I customize the UI colors?**
A: Yes! Edit CSS variables in `src/index.css`.

**Q: Is this HIPAA compliant?**
A: No. This is an educational tool, not for production healthcare use.

---

## ✅ Checklist

Before considering setup complete:

- [ ] Node.js 18+ installed
- [ ] Dependencies installed (`npm install`)
- [ ] Dev server runs (`npm run dev`)
- [ ] App loads in browser
- [ ] Triage feature works with AI
- [ ] Prescription OCR works
- [ ] Interaction checker works
- [ ] Nutrition plan generates
- [ ] Recovery timeline generates
- [ ] No console errors
- [ ] All pages navigate correctly

---

## 🎉 Success!

If all tests pass, your MedSense 360 installation is complete and fully functional with GLM 5.1 AI integration via Puter.js!

**Next Steps:**
1. Explore all features
2. Customize for your use case
3. Read the main README.md
4. Start building!

---

**Need Help?** Open an issue on GitHub or contact support.
