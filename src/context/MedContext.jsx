import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'

const MedContext = createContext(null)

export function MedProvider({ children }) {
  const [prescriptionData, setPrescriptionData] = useState(null)
  const [triageData, setTriageData] = useState(null)
  const [interactionData, setInteractionData] = useState(null)
  const [medications, setMedications] = useState([])
  const [conditions, setConditions] = useState([])
  const [patientInfo, setPatientInfo] = useState({ age: '', gender: '' })

  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id)
      } else {
        setAuthLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id)
      } else {
        setProfile(null)
        setPatientInfo({ age: '', gender: '' })
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      
      if (data) {
        setProfile(data)
        setPatientInfo({
          age: data.age?.toString() || '',
          gender: data.gender || ''
        })
      }
    } finally {
      setAuthLoading(false)
    }
  }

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
    session,
    user,
    profile,
    authLoading,
    fetchProfile
  }

  return <MedContext.Provider value={value}>{children}</MedContext.Provider>
}

export function useMed() {
  const ctx = useContext(MedContext)
  if (!ctx) throw new Error('useMed must be used within MedProvider')
  return ctx
}
