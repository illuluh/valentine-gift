import { motion } from 'framer-motion'

function AnimatedText({ children, delay = 0, as = 'div', className = '' }) {
  const Component = motion[as] || motion.div

  return (
    <Component
      className={className}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: delay / 1000,
        duration: 0.6,
        ease: 'easeOut',
      }}
    >
      {children}
    </Component>
  )
}

export default AnimatedText
