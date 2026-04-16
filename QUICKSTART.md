# ⚡ MedSense 360 - Quick Start

Get up and running in 5 minutes!

---

## 🚀 Installation (2 minutes)

```bash
# 1. Navigate to project folder
cd medsense-360

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

**Open browser:** http://localhost:5173

---

## 🎯 Test All Features (3 minutes)

### 1️⃣ Differential Triage (30 seconds)

1. Click **"Start Triage"**
2. Select: **Fever**, **Headache**, **Cough**
3. Age: **32**, Gender: **Male**
4. Click **"Run Differential Analysis"**
5. ✅ See AI-generated differential diagnoses

---

### 2️⃣ Prescription Decoder (30 seconds)

1. Navigate to **"Prescription"**
2. Click **"Paste Text"** tab
3. Paste this sample:
   ```
   Dr. Sharma M.D.
   Patient: John Doe, Age: 32
   
   Rx:
   1. Tab Amoxicillin 500mg — 1 tab TID x 7 days
   2. Tab Paracetamol 650mg — SOS for fever
   3. Cap Omeprazole 20mg — OD before breakfast x 10 days
   ```
4. Click **"Process Text"**
5. ✅ See structured medication extraction

---

### 3️⃣ Interaction Checker (30 seconds)

1. Navigate to **"Interactions"**
2. Medications auto-populate from prescription
3. Click **"Run Interaction Check"**
4. ✅ See interaction matrix and safety recommendations

---

### 4️⃣ Nutri-Plan (30 seconds)

1. Navigate to **"Nutrition"**
2. Click **"Generate Nutri-Plan"**
3. ✅ See pharmacology-aware meal plan

---

### 5️⃣ Recovery Timeline (30 seconds)

1. Navigate to **"Recovery"**
2. Click **"Project Recovery"**
3. ✅ See day-by-day recovery timeline

---

## 🎉 Success!

All features working? You're ready to explore MedSense 360!

---

## 📚 Next Steps

- Read [README.md](README.md) for full documentation
- Check [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed setup
- Review [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for API reference

---

## 🐛 Issues?

**AI not responding?**
- Check internet connection
- Wait 5-10 seconds (AI takes time)
- App will fallback to mock data automatically

**Port already in use?**
```bash
npm run dev -- --port 3000
```

**Dependencies not installing?**
```bash
rm -rf node_modules package-lock.json
npm install
```

---

## 💡 Pro Tips

1. **Use real prescription images** - Upload JPG/PNG for OCR testing
2. **Try different symptoms** - Test various medical scenarios
3. **Check console** - Open DevTools (F12) to see AI responses
4. **Customize prompts** - Edit `src/services/aiService.js` to tune AI behavior

---

**Ready to build?** Start customizing MedSense 360 for your use case! 🚀
