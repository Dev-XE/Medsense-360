import { Routes, Route } from 'react-router-dom'
import { MedProvider } from './context/MedContext'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Prescription from './pages/Prescription'
import Triage from './pages/Triage'
import Interactions from './pages/Interactions'
import NutriPlan from './pages/NutriPlan'
import Recovery from './pages/Recovery'

export default function App() {
  return (
    <MedProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route element={<Layout />}>
          <Route path="/prescription" element={<Prescription />} />
          <Route path="/triage" element={<Triage />} />
          <Route path="/interactions" element={<Interactions />} />
          <Route path="/nutrition" element={<NutriPlan />} />
          <Route path="/recovery" element={<Recovery />} />
        </Route>
      </Routes>
    </MedProvider>
  )
}
