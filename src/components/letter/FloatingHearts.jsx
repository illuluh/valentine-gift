import { AnimatePresence, motion } from 'framer-motion'

const hearts = [
  { left: '20%', scale: 0.6, yDuration: 4, xDuration: 2, delay: 0.7 },
  { left: '55%', scale: 1.0, yDuration: 5, xDuration: 4, delay: 0.7 },
  { left: '10%', scale: 0.8, yDuration: 7, xDuration: 2, delay: 0.7 },
]

function FloatingHearts({ active }) {
  return (
    <div className="hearts-container">
      <AnimatePresence>
        {active && hearts.map((h, i) => (
          <motion.div
            key={i}
            className="heart-shape"
            style={{ left: h.left, scale: h.scale }}
            initial={{ y: 0, x: 0, opacity: 1 }}
            animate={{
              y: -600,
              x: [0, 50, 0, 50, 0],
            }}
            transition={{
              y: { duration: h.yDuration, ease: 'linear', delay: h.delay },
              x: {
                duration: h.xDuration,
                ease: 'easeInOut',
                repeat: Math.ceil(h.yDuration / h.xDuration),
                repeatType: 'mirror',
                delay: h.delay,
              },
            }}
            exit={{ opacity: 0 }}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}

export default FloatingHearts
