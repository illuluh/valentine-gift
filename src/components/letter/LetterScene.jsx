import { useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useMotionValue, useTransform } from 'framer-motion'
import Envelope from './Envelope'
import FloatingHearts from './FloatingHearts'
import SwipeHint from './SwipeHint'
import useAudio from '../../hooks/useAudio'

function LetterScene() {
  const [phase, setPhase] = useState('closed')
  const navigate = useNavigate()
  const { play } = useAudio()
  const timers = useRef([])

  // Drag motion value for visual feedback
  const dragY = useMotionValue(0)
  const dragRotate = useTransform(dragY, [-300, 0], [-5, 0])
  const dragScale = useTransform(dragY, [-300, 0], [0.9, 1])

  const handleEnvelopeClick = useCallback(() => {
    if (phase !== 'closed') return

    setPhase('opening')
    play('./sounds/dreaming_sound.m4a')

    // After opening animation -> open
    const t1 = setTimeout(() => setPhase('open'), 800)
    // After reading pause -> show swipe hint
    const t2 = setTimeout(() => setPhase('hinting'), 2800)

    timers.current = [t1, t2]
  }, [phase, play])

  const handleSwipeComplete = useCallback(() => {
    setPhase('transitioning')
    // Clear any pending timers
    timers.current.forEach(clearTimeout)
    // Navigate after exit animation
    setTimeout(() => navigate('/welcome'), 600)
  }, [navigate])

  const handleContinue = useCallback(() => {
    handleSwipeComplete()
  }, [handleSwipeComplete])

  const isDraggable = phase === 'hinting'
  const isTransitioning = phase === 'transitioning'
  const heartsActive = phase !== 'closed'

  return (
    <div className="letter-scene">
      <motion.div
        className="letter-assembly"
        drag={isDraggable ? 'y' : false}
        dragConstraints={{ top: -300, bottom: 0 }}
        dragElastic={0.1}
        style={{
          y: isDraggable ? dragY : undefined,
          rotate: isDraggable ? dragRotate : 0,
          scale: isDraggable ? dragScale : 1,
        }}
        onDragEnd={(event, info) => {
          if (info.offset.y < -150) {
            handleSwipeComplete()
          }
        }}
        animate={isTransitioning
          ? { y: '-100vh', opacity: 0 }
          : {}
        }
        transition={isTransitioning
          ? { type: 'spring', damping: 20, stiffness: 100 }
          : {}
        }
      >
        <Envelope phase={phase} onClick={handleEnvelopeClick} />
        <FloatingHearts active={heartsActive} />
      </motion.div>

      <SwipeHint
        visible={phase === 'hinting'}
        onContinue={handleContinue}
      />
    </div>
  )
}

export default LetterScene
