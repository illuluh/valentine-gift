import { useState, useRef, useCallback, useEffect } from 'react'

function useDodge(initialDelay = 1800) {
  const [position, setPosition] = useState(null)
  const [attempts, setAttempts] = useState(0)
  const buttonRef = useRef(null)
  const dodgeReady = useRef(false)
  const lastDodgeTime = useRef(0)
  const positionRef = useRef(null)

  // Initialize: capture initial position after animation delay
  useEffect(() => {
    const timer = setTimeout(() => {
      if (buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect()
        const initialPos = { x: rect.left, y: rect.top }
        positionRef.current = initialPos
        setPosition(initialPos)
        dodgeReady.current = true
      }
    }, initialDelay)

    return () => clearTimeout(timer)
  }, [initialDelay])

  const performDodge = useCallback((mouseX, mouseY) => {
    if (!dodgeReady.current || !buttonRef.current) return

    // Use the ref for current position (always in sync, no stale closure)
    const currentPos = positionRef.current
    if (!currentPos) return

    const btnRect = buttonRef.current.getBoundingClientRect()
    const btnW = btnRect.width
    const btnH = btnRect.height
    const btnCenterX = currentPos.x + btnW / 2
    const btnCenterY = currentPos.y + btnH / 2

    // Escape vector: away from mouse
    let dx = btnCenterX - mouseX
    let dy = btnCenterY - mouseY
    const dist = Math.sqrt(dx * dx + dy * dy)

    const escapeDistance = 150 + Math.random() * 100

    if (dist > 0) {
      dx = (dx / dist) * escapeDistance
      dy = (dy / dist) * escapeDistance
    } else {
      const angle = Math.random() * Math.PI * 2
      dx = Math.cos(angle) * escapeDistance
      dy = Math.sin(angle) * escapeDistance
    }

    // Add jitter for unpredictability
    dx += (Math.random() - 0.5) * 80
    dy += (Math.random() - 0.5) * 80

    // Viewport bounds
    const minX = 20
    const minY = 20
    const maxX = window.innerWidth - btnW - 20
    const maxY = window.innerHeight - btnH - 20

    let newX = Math.max(minX, Math.min(maxX, currentPos.x + dx))
    let newY = Math.max(minY, Math.min(maxY, currentPos.y + dy))

    // Anti-cornering: bounce to opposite side
    if (newX <= minX + 5 || newX >= maxX - 5) {
      newX = newX <= minX + 5
        ? maxX - Math.random() * 100
        : minX + Math.random() * 100
    }
    if (newY <= minY + 5 || newY >= maxY - 5) {
      newY = newY <= minY + 5
        ? maxY - Math.random() * 100
        : minY + Math.random() * 100
    }

    const newPos = { x: newX, y: newY }
    positionRef.current = newPos
    setPosition(newPos)
    setAttempts(prev => prev + 1)
    lastDodgeTime.current = Date.now()
  }, [])

  // Keep a ref to performDodge for the mousemove listener
  const performDodgeRef = useRef(performDodge)
  performDodgeRef.current = performDodge

  // Proximity detection on document mousemove
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!dodgeReady.current || !buttonRef.current) return

      const now = Date.now()
      if (now - lastDodgeTime.current < 150) return

      const btnRect = buttonRef.current.getBoundingClientRect()
      const btnCenterX = btnRect.left + btnRect.width / 2
      const btnCenterY = btnRect.top + btnRect.height / 2
      const dist = Math.sqrt(
        (e.clientX - btnCenterX) ** 2 + (e.clientY - btnCenterY) ** 2
      )

      if (dist < 80) {
        performDodgeRef.current(e.clientX, e.clientY)
      }
    }

    document.addEventListener('mousemove', handleMouseMove)
    return () => document.removeEventListener('mousemove', handleMouseMove)
  }, [])

  const dodge = useCallback((mouseX, mouseY) => {
    performDodge(mouseX, mouseY)
  }, [performDodge])

  return { position, attempts, dodge, buttonRef }
}

export default useDodge
