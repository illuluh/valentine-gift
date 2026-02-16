import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import KaomojiBackground from '../components/KaomojiBackground'
import Kaomoji from '../components/Kaomoji'
import FlowerAnimation from '../components/FlowerAnimation'
import useAudio from '../hooks/useAudio'
import '../styles/romantic.css'

const scenes = [
  {
    id: 'intro',
    image: './images/kitty_thinking.jpeg',
    lines: [
      { text: 'sooo...', delay: 0 },
      { text: 'you picked me huh?', delay: 0.6 },
      { text: '(˶ᵔ ᵕ ᵔ˶)', delay: 1.2, isKaomoji: true },
    ],
    bg: 'linear-gradient(135deg, #f0e6f6 0%, #ffe6e6 100%)',
  },
  {
    id: 'compliment',
    image: './images/kitty_butt.jpeg',
    lines: [
      { text: 'ok but like...', delay: 0 },
      { text: 'do you even realize', delay: 0.5 },
      { text: 'how absolutely GORGEOUS you are??', delay: 1.0 },
      { text: "cause i'm literally in shambles rn", delay: 1.6 },
      { text: '♡´・ᴗ・`♡', delay: 2.2, isKaomoji: true },
    ],
    bg: 'linear-gradient(135deg, #ffe6e6 0%, #f5d5f5 100%)',
  },
  {
    id: 'explain',
    image: './images/hamster_explaining.jpeg',
    lines: [
      { text: 'me explaining to my friends', delay: 0 },
      { text: 'why you are literally the most', delay: 0.5 },
      { text: 'perfect human to ever exist:', delay: 1.0 },
      { text: '"nah fr fr you don\'t understand"', delay: 1.6 },
      { text: '"this one is DIFFERENT"', delay: 2.1 },
      { text: '(≧◡≦)', delay: 2.6, isKaomoji: true },
    ],
    bg: 'linear-gradient(135deg, #f5d5f5 0%, #e6e0ff 100%)',
  },
  {
    id: 'staring',
    image: './images/staring.jpeg',
    lines: [
      { text: 'me staring at you', delay: 0 },
      { text: 'for the 47th time today', delay: 0.6 },
      { text: 'its not my fault ok!!', delay: 1.2 },
      { text: "it's your fault being MY king!", delay: 1.8 },
      { text: '(⸝⸝⸝°_°⸝⸝⸝)', delay: 2.3, isKaomoji: true },
    ],
    bg: 'linear-gradient(135deg, #e6e0ff 0%, #ffe6f0 100%)',
  },
  {
    id: 'doYouKnow',
    image: './images/do_you_know.jpeg',
    lines: [
      { text: 'do you know what you did to me?', delay: 0 },
      { text: "you literally rewired my whole brain", delay: 0.6 },
      { text: 'now everything reminds me of you', delay: 1.2 },
      { text: 'a song? you. sunset? you. breathing? also you.', delay: 1.8 },
      { text: "it's giving obsessed and i'm not even sorry", delay: 2.5 },
      { text: '(´,,•ω•,,)♡', delay: 3.1, isKaomoji: true },
    ],
    bg: 'linear-gradient(135deg, #ffe6f0 0%, #f0e6f6 100%)',
  },
  {
    id: 'approved',
    image: './images/Approved.jpeg',
    lines: [
      { text: 'final verdict:', delay: 0 },
      { text: "you're officially THE ONE", delay: 0.6 },
      { text: 'certified soulmate material', delay: 1.1 },
      { text: 'no refunds no exchanges', delay: 1.6 },
      { text: "you're stuck with me forever bestie", delay: 2.1 },
      { text: '♡♡♡', delay: 2.7, isKaomoji: true },
    ],
    bg: 'linear-gradient(135deg, #ffe6e6 0%, #ffd4e8 50%, #f0e6f6 100%)',
  },
  {
    id: 'finale',
    image: null,
    lines: [
      { text: 'i love you', delay: 0, isBig: true },
      { text: 'like a LOT a lot', delay: 0.8 },
      { text: 'more than words could ever say', delay: 1.4 },
      { text: 'more than memes could ever express', delay: 2.0 },
      { text: 'and as a thanks i still got for you one last gift (PRESS NEXT WHEN YOUR READY AND IN MIND SET)', delay: 2.6 },
      { text: '(˶˃ ᵕ ˂˶) ♡', delay: 3.2, isKaomoji: true, isBig: true },
    ],
    bg: 'linear-gradient(135deg, #f0e6f6 0%, #ffe6e6 30%, #ffd4e8 60%, #e6e0ff 100%)',
  },
  {
    id: 'flower',
    component: <FlowerAnimation />,
    bg: '#000000',
    hideNav: false,
  },
]

function RomanticPage() {
  const [currentScene, setCurrentScene] = useState(0)
  const [sceneReady, setSceneReady] = useState(false)
  const { play } = useAudio()

  const scene = scenes[currentScene]
  const isLastScene = currentScene === scenes.length - 1

  // Scene entrance timing
  useEffect(() => {
    setSceneReady(false)
    const timer = setTimeout(() => setSceneReady(true), 300)
    return () => clearTimeout(timer)
  }, [currentScene])

  // Play dreaming sound on the finale scene
  useEffect(() => {
    if (scene.id === 'finale') {
      play('./sounds/thegoodending_sound.m4a')
    } else if (scene.id === 'flower') {
      play('./sounds/the_end.m4a', { loop: true })
    }
  }, [scene.id, play])

  const handleNext = useCallback(() => {
    if (!isLastScene) {
      setCurrentScene(prev => prev + 1)
    }
  }, [isLastScene])

  const handlePrev = useCallback(() => {
    if (currentScene > 0) {
      setCurrentScene(prev => prev - 1)
    }
  }, [currentScene])

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        handleNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        handlePrev()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [handleNext, handlePrev])

  return (
    <motion.div
      className="page-romantic"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      style={{ background: scene.bg }}
    >
      <KaomojiBackground />

      {/* Progress dots */}
      <div className="scene-progress">
        {scenes.map((_, i) => (
          <motion.div
            key={i}
            className={`progress-dot ${i === currentScene ? 'active' : ''} ${i < currentScene ? 'done' : ''}`}
            animate={{
              scale: i === currentScene ? 1.3 : 1,
            }}
            transition={{ type: 'spring', stiffness: 300 }}
          />
        ))}
      </div>

      {/* Scene content */}
      <main className="content-wrapper romantic-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={scene.id}
            className={`romantic-scene ${scene.id === 'finale' ? 'finale-scene' : ''}`}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            {/* Custom Component or Standard Scene */}
            {scene.component ? (
              scene.component
            ) : (
              <>
                {/* Image */}
                {scene.image && (
                  <motion.div
                    className="scene-image-wrapper"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
                  >
                    <img src={scene.image} alt="" className="scene-image" />
                  </motion.div>
                )}

                {/* Text lines */}
                <div className="scene-text">
                  {sceneReady && scene.lines.map((line, i) => (
                    <motion.div
                      key={`${scene.id}-${i}`}
                      className={`scene-line ${line.isKaomoji ? 'line-kaomoji' : ''} ${line.isBig ? 'line-big' : ''}`}
                      initial={{ opacity: 0, y: 25 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: line.delay,
                        duration: 0.5,
                        ease: 'easeOut',
                      }}
                    >
                      {line.isKaomoji ? (
                        <Kaomoji>{line.text}</Kaomoji>
                      ) : (
                        line.text
                      )}
                    </motion.div>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="scene-nav">
          {currentScene > 0 && (
            <motion.button
              className="nav-btn nav-prev"
              onClick={handlePrev}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              ← back
            </motion.button>
          )}

          {!isLastScene ? (
            <motion.button
              className="nav-btn nav-next"
              onClick={handleNext}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              next →
            </motion.button>
          ) : (
            <motion.div
              className="finale-hearts"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 3.5, type: 'spring', stiffness: 200 }}
            >
              <span className="big-heart">♡</span>
            </motion.div>
          )}
        </div>
      </main>
    </motion.div>
  )
}

export default RomanticPage
