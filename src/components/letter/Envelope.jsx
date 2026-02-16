import { motion } from 'framer-motion'
import LetterContent from './LetterContent'

const flapVariants = {
  closed: { rotateX: 0, zIndex: 5 },
  opening: { rotateX: 180, zIndex: 1 },
  open: { rotateX: 180, zIndex: 1 },
  hinting: { rotateX: 180, zIndex: 1 },
  transitioning: { rotateX: 180, zIndex: 1 },
}

const letterVariants = {
  closed: { y: 0, zIndex: 1 },
  opening: { y: -100, zIndex: 2 },
  open: { y: -100, zIndex: 2 },
  hinting: { y: -100, zIndex: 2 },
  transitioning: { y: -100, zIndex: 2 },
}

function Envelope({ phase, onClick }) {
  const isClosed = phase === 'closed'
  const isOpen = phase !== 'closed'

  return (
    <motion.div
      className={`envelope-wrapper ${isClosed ? 'envelope-closed-glow' : ''}`}
      onClick={onClick}
      // Idle floating when closed
      animate={isClosed
        ? { y: [0, -8, 0], rotate: [0, 0.5, -0.5, 0] }
        : { y: 0, rotate: 0 }
      }
      transition={isClosed
        ? {
            y: { repeat: Infinity, duration: 3, ease: 'easeInOut' },
            rotate: { repeat: Infinity, duration: 4, ease: 'easeInOut' },
          }
        : { duration: 0.3 }
      }
      whileHover={isClosed ? { scale: 1.03 } : {}}
      whileTap={isClosed ? { scale: 0.98 } : {}}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick()
        }
      }}
    >
      <div className="envelope">
        {/* Flap */}
        <motion.div
          className="envelope-flap"
          variants={flapVariants}
          animate={phase}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        />

        {/* Pocket */}
        <div className="envelope-pocket" />

        {/* Letter paper */}
        <motion.div
          className="letter-paper"
          variants={letterVariants}
          animate={phase}
          transition={{ duration: 0.5, delay: 0.4, ease: [0.4, 0, 0.2, 1] }}
        >
          <LetterContent isOpen={isOpen} />
        </motion.div>
      </div>
    </motion.div>
  )
}

export default Envelope
