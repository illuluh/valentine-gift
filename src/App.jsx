import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import LetterPage from './pages/LetterPage'
import WelcomePage from './pages/WelcomePage'
import ConfirmationPage from './pages/ConfirmationPage'
import RomanticPage from './pages/RomanticPage'
import FunPage from './pages/FunPage'
import { useEffect } from 'react'

function App() {
  const location = useLocation()

  // Preload critical audio files
  useEffect(() => {
    const sounds = ['./sounds/sus_sound.m4a', './sounds/dreaming_sound.m4a']
    sounds.forEach(src => {
      const audio = new Audio(src)
      audio.preload = 'auto'
    })
  }, [])

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LetterPage />} />
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/romantic" element={<RomanticPage />} />
        <Route path="/confirmation" element={<ConfirmationPage />} />
        <Route path="/fun" element={<FunPage />} />
      </Routes>
    </AnimatePresence>
  )
}

export default App
