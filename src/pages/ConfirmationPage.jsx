import { useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import KaomojiBackground from '../components/KaomojiBackground'
import AnimatedText from '../components/AnimatedText'
import Kaomoji from '../components/Kaomoji'
import DodgeButton from '../components/confirmation/DodgeButton'
import GrowingButton from '../components/confirmation/GrowingButton'
import ImageSpamLayer from '../components/confirmation/ImageSpamLayer'
import useAudio from '../hooks/useAudio'
import '../styles/confirmation.css'

const ENLARGE_THRESHOLD = 3
const SPAM_THRESHOLD = 5
const VERY_ENLARGE_THRESHOLD = 8

function ConfirmationPage() {
  const navigate = useNavigate()
  const [dodgeAttempts, setDodgeAttempts] = useState(0)
  const [spamImages, setSpamImages] = useState([])
  const { play } = useAudio()
  const spamIdCounter = useRef(0)

  const handleDodge = useCallback((newAttempts) => {
    setDodgeAttempts(newAttempts)

    // Spam images + sounds after threshold
    if (newAttempts >= SPAM_THRESHOLD) {
      play('./sounds/sus_sound.m4a', { overlap: true })

      setSpamImages(prev => {
        const newImage = {
          id: spamIdCounter.current++,
          left: Math.random() * 85,
          top: Math.random() * 85,
          rotate: Math.random() * 30 - 15,
          width: 60 + Math.random() * 80,
        }
        const updated = [...prev, newImage]
        // Cap at 40
        if (updated.length > 40) {
          return updated.slice(updated.length - 40)
        }
        return updated
      })
    }
  }, [play])

  const handleNoClick = useCallback(() => {
    navigate('/welcome')
  }, [navigate])

  return (
    <motion.div
      className="page-confirmation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <KaomojiBackground />
      <ImageSpamLayer images={spamImages} />

      <main className="content-wrapper">
        <AnimatedText delay={300}>
          <div className="confirmation-image">
            <img src="./images/really_gay.jpeg" alt="really?" />
          </div>
        </AnimatedText>

        <AnimatedText delay={800} as="h1">
          Are you sure about that bozo? <Kaomoji>{'(¬_¬ )'}</Kaomoji>
        </AnimatedText>

        <div className="button-group">
          <DodgeButton onDodge={handleDodge} />
          <GrowingButton
            dodgeAttempts={dodgeAttempts}
            onClick={handleNoClick}
            enlargeThreshold={ENLARGE_THRESHOLD}
            veryEnlargeThreshold={VERY_ENLARGE_THRESHOLD}
          />
        </div>
      </main>
    </motion.div>
  )
}

export default ConfirmationPage
