import { motion } from 'framer-motion'
import KaomojiBackground from '../components/KaomojiBackground'
import LetterScene from '../components/letter/LetterScene'
import '../styles/letter.css'

function LetterPage() {
  return (
    <motion.div
      className="letter-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ y: '-100vh', opacity: 0 }}
      transition={{ duration: 0.5, type: 'spring', damping: 25 }}
    >
      <KaomojiBackground />
      <div className="content-wrapper">
        <LetterScene />
      </div>
    </motion.div>
  )
}

export default LetterPage
