import { createContext, useContext, useState } from 'react'

const MedContext = createContext(null)

export function MedProvider({ children }) {
  const [prescriptionData, setPrescriptionData] = useState(null)
  const [triageData, setTriageData] = useState(null)
  const [interactionData, setInteractionData] = useState(null)
  const [medications, setMedications] = useState([])
  const [conditions, setConditions] = useState([])
  const [patientInfo, setPatientInfo] = useState({ age: '', gender: '' })

  const value = {
    prescriptionData,
    setPrescriptionData,
    triageData,
    setTriageData,
    interactionData,
    setInteractionData,
    medications,
    setMedications,
    conditions,
    setConditions,
    patientInfo,
    setPatientInfo,
  }

  return <MedContext.Provider value={value}>{children}</MedContext.Provider>
}

export function useMed() {
  const ctx = useContext(MedContext)
  if (!ctx) throw new Error('useMed must be used within MedProvider')
  return ctx
}
