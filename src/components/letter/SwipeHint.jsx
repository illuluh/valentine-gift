import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

function SwipeHint({ visible, onContinue }) {
  const [showFallback, setShowFallback] = useState(false)

  // Keyboard fallback: show continue button after 5s
  useEffect(() => {
    if (!visible) {
      setShowFallback(false)
      return
    }

    const timer = setTimeout(() => {
      setShowFallback(true)
    }, 5000)

    return () => clearTimeout(timer)
  }, [visible])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="swipe-hint"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          aria-label="Swipe upward to continue"
        >
          <motion.span
            className="swipe-arrow"
            animate={{ y: [-5, 5, -5] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
          >
            ↑
          </motion.span>
          <span className="swipe-hint-text">Swipe the letter up</span>

          <AnimatePresence>
            {showFallback && (
              <motion.button
                className="continue-fallback"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                onClick={onContinue}
              >
                Continue →
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default SwipeHint
