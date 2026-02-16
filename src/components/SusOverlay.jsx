import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './SusOverlay.css'

// Generate a random position that avoids the center zone (where buttons are)
function getRandomPosition() {
  // Buttons are roughly in the center of the screen (30%-70% x, 40%-75% y)
  // We want images scattered AWAY from that zone
  let x, y
  const zone = Math.floor(Math.random() * 4)

  switch (zone) {
    case 0: // top area
      x = Math.random() * 85 + 5
      y = Math.random() * 25 + 2
      break
    case 1: // bottom area
      x = Math.random() * 85 + 5
      y = Math.random() * 20 + 78
      break
    case 2: // left side
      x = Math.random() * 20 + 2
      y = Math.random() * 80 + 5
      break
    case 3: // right side
      x = Math.random() * 20 + 78
      y = Math.random() * 80 + 5
      break
  }

  return { x, y }
}

let idCounter = 0

function SusOverlay({ visible }) {
  const [images, setImages] = useState([])
  const spawnIntervalRef = useRef(null)

  // Spawn images continuously while hovering
  const startSpawning = useCallback(() => {
    // Spawn a burst of 3-5 images immediately
    const burstCount = 3 + Math.floor(Math.random() * 3)
    const burst = []
    for (let i = 0; i < burstCount; i++) {
      const pos = getRandomPosition()
      burst.push({
        id: idCounter++,
        left: pos.x,
        top: pos.y,
        rotate: Math.random() * 40 - 20,
        width: 60 + Math.random() * 60,
        delay: i * 0.08,
      })
    }
    setImages(prev => [...prev, ...burst])

    // Keep spawning more every 300ms
    spawnIntervalRef.current = setInterval(() => {
      const pos = getRandomPosition()
      setImages(prev => {
        const next = [...prev, {
          id: idCounter++,
          left: pos.x,
          top: pos.y,
          rotate: Math.random() * 40 - 20,
          width: 50 + Math.random() * 70,
          delay: 0,
        }]
        // Cap at 30 to keep it performant
        if (next.length > 30) return next.slice(next.length - 30)
        return next
      })
    }, 300)
  }, [])

  const stopSpawning = useCallback(() => {
    if (spawnIntervalRef.current) {
      clearInterval(spawnIntervalRef.current)
      spawnIntervalRef.current = null
    }
  }, [])

  useEffect(() => {
    if (visible) {
      startSpawning()
    } else {
      stopSpawning()
      // Clear images with a slight delay so exit animations play
      const timer = setTimeout(() => setImages([]), 400)
      return () => clearTimeout(timer)
    }

    return () => stopSpawning()
  }, [visible, startSpawning, stopSpawning])

  return (
    <div className="sus-scatter-container" aria-hidden="true">
      <AnimatePresence>
        {images.map(img => (
          <motion.img
            key={img.id}
            src="./images/sus_gay.jpeg"
            alt=""
            className="sus-scatter-image"
            style={{
              left: `${img.left}%`,
              top: `${img.top}%`,
              width: `${img.width}px`,
            }}
            initial={{ scale: 0, opacity: 0, rotate: 0 }}
            animate={{
              scale: 1,
              opacity: 0.9,
              rotate: img.rotate,
            }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{
              duration: 0.25,
              delay: img.delay,
              ease: 'easeOut',
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}

export default SusOverlay
