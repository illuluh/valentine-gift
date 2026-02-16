import { motion } from 'framer-motion'

function GrowingButton({ dodgeAttempts, onClick, enlargeThreshold = 3, veryEnlargeThreshold = 8 }) {
  let scale = 1
  let extraClass = ''

  if (dodgeAttempts >= veryEnlargeThreshold) {
    scale = 2.2
    extraClass = 'very-enlarged'
  } else if (dodgeAttempts >= enlargeThreshold) {
    scale = 1.5
    extraClass = 'enlarged'
  }

  return (
    <motion.button
      className={`confirm-btn no-btn ${extraClass}`}
      onClick={onClick}
      animate={{ scale }}
      whileHover={{ scale: scale * 1.08 }}
      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
    >
      No <span className="kaomoji-inline">♡</span>
    </motion.button>
  )
}

export default GrowingButton
