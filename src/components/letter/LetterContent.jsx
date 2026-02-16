import { motion } from 'framer-motion'

const lines = [
  { text: 'To: My Favorite Person', className: 'line-addressee', delay: 0.6 },
  { text: 'hey you... yeah, you (˶ ˘ ᵕ˘)', className: '', delay: 0.9 },
  { text: 'you literally make my heart go brrr', className: '', delay: 1.2 },
  { text: 'every single day with you feels like', className: '', delay: 1.5 },
  { text: 'a cheat code for happiness', className: '', delay: 1.7 },
  { text: 'anyway... i made this whole thing just for u ♡', className: '', delay: 2.0 },
]

function LetterContent({ isOpen }) {
  return (
    <div className="letter-content">
      {lines.map((line, i) => (
        <motion.div
          key={i}
          className={`letter-line ${line.className}`}
          initial={{ opacity: 0 }}
          animate={isOpen ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: isOpen ? line.delay : 0, duration: 0.4 }}
        >
          {line.text}
        </motion.div>
      ))}
    </div>
  )
}

export default LetterContent
