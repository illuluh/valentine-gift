import { useState, useEffect, useRef, useCallback } from 'react'
import './KaomojiBackground.css'

const KAOMOJIS = [
  '(˶ ˘ ᵕ˘)',
  '♡',
  '(≧◡≦)',
  '(ᵔ◡ᵔ)',
  '♥',
  '(｡◕‿◕｡)',
  '(´｡• ᵕ •｡`)',
  '(✿◠‿◠)',
  '❤',
  '(◕ᴗ◕✿)',
]

let idCounter = 0

function KaomojiBackground() {
  const [kaomojis, setKaomojis] = useState([])
  const intervalRef = useRef(null)

  const spawnKaomoji = useCallback(() => {
    const newKaomoji = {
      id: idCounter++,
      emoji: KAOMOJIS[Math.floor(Math.random() * KAOMOJIS.length)],
      left: Math.random() * 90 + 5,
      duration: 8 + Math.random() * 12,
    }
    setKaomojis(prev => [...prev, newKaomoji])
  }, [])

  const removeKaomoji = useCallback((id) => {
    setKaomojis(prev => prev.filter(k => k.id !== id))
  }, [])

  useEffect(() => {
    // Spawn initial one
    spawnKaomoji()

    // Spawn every 2-4 seconds
    const scheduleNext = () => {
      intervalRef.current = setTimeout(() => {
        spawnKaomoji()
        scheduleNext()
      }, 2000 + Math.random() * 2000)
    }
    scheduleNext()

    return () => {
      if (intervalRef.current) clearTimeout(intervalRef.current)
    }
  }, [spawnKaomoji])

  return (
    <div className="kaomoji-ambient" aria-hidden="true">
      {kaomojis.map(k => (
        <span
          key={k.id}
          className="kaomoji-float"
          style={{
            left: `${k.left}%`,
            animationDuration: `${k.duration}s`,
          }}
          onAnimationEnd={() => removeKaomoji(k.id)}
        >
          {k.emoji}
        </span>
      ))}
    </div>
  )
}

export default KaomojiBackground
