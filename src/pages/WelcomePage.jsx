import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import KaomojiBackground from '../components/KaomojiBackground'
import AnimatedText from '../components/AnimatedText'
import Kaomoji from '../components/Kaomoji'
import SusOverlay from '../components/SusOverlay'
import useAudio from '../hooks/useAudio'
import '../styles/welcome.css'

function WelcomePage() {
  const navigate = useNavigate()
  const { play, stop } = useAudio()
  const [susVisible, setSusVisible] = useState(false)
  const touchedSebastian = useRef(false)
  const susSoundRef = useRef(null)

  const handleSebastianEnter = useCallback(() => {
    setSusVisible(true)
    susSoundRef.current = play('./sounds/sus_sound.m4a')
  }, [play])

  const handleSebastianLeave = useCallback(() => {
    setSusVisible(false)
    stop(susSoundRef)
    touchedSebastian.current = false
  }, [stop])

  const handleSebastianTouch = useCallback((e) => {
    e.preventDefault()
    if (!touchedSebastian.current) {
      touchedSebastian.current = true
      setSusVisible(true)
      susSoundRef.current = play('./sounds/sus_sound.m4a')
    }
  }, [play])

  const handleChoice = useCallback((route) => {
    if (route === 'sebastian') {
      navigate('/confirmation')
    } else {
      navigate('/romantic')
    }
  }, [navigate])

  return (
    <motion.div
      className="page-welcome"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <KaomojiBackground />
      <SusOverlay visible={susVisible} />

      <main className="content-wrapper">
        <section className="question-block">
          <AnimatedText delay={300} as="h1">
            Who do you love the most <Kaomoji>{'(˶ ˘ ᵕ˘)'}</Kaomoji>?
          </AnimatedText>
        </section>

        <section className="choices-block">
          <AnimatedText delay={800}>
            <button
              className="choice-btn"
              onClick={() => handleChoice('romantic')}
            >
              Me
            </button>
          </AnimatedText>

          <AnimatedText delay={1000}>
            <button
              className="choice-btn"
              onClick={() => handleChoice('romantic')}
            >
              Me!!
            </button>
          </AnimatedText>

          <AnimatedText delay={1200}>
            <button
              className="choice-btn"
              onClick={() => handleChoice('romantic')}
            >
              Me!!!
            </button>
          </AnimatedText>

          <AnimatedText delay={1500}>
            <button
              className="choice-btn choice-sebastian"
              onMouseEnter={handleSebastianEnter}
              onMouseLeave={handleSebastianLeave}
              onTouchStart={handleSebastianTouch}
              onClick={() => handleChoice('sebastian')}
            >
              Sebastian
            </button>
          </AnimatedText>
        </section>

        <AnimatedText delay={2000}>
          <button
            className="fun-btn"
            onClick={() => navigate('/fun')}
          >
            Just for fun
          </button>
        </AnimatedText>
      </main>
    </motion.div>
  )
}

export default WelcomePage
