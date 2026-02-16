import { useCallback, useEffect, useRef } from 'react'
import useDodge from '../../hooks/useDodge'

function DodgeButton({ onDodge }) {
  const { position, attempts, dodge, buttonRef } = useDodge(1800)
  const prevAttempts = useRef(0)

  // Report dodge attempts to parent
  useEffect(() => {
    if (attempts > prevAttempts.current) {
      prevAttempts.current = attempts
      onDodge(attempts)
    }
  }, [attempts, onDodge])

  const handleMouseEnter = useCallback((e) => {
    dodge(e.clientX, e.clientY)
  }, [dodge])

  const handleMouseMove = useCallback((e) => {
    // Also dodge on mousemove within the button (catches edge cases)
    dodge(e.clientX, e.clientY)
  }, [dodge])

  const handleTouchStart = useCallback((e) => {
    e.preventDefault()
    const touch = e.touches[0]
    dodge(touch.clientX, touch.clientY)
  }, [dodge])

  // Before we have an initial position, render normally in the flow
  if (!position) {
    return (
      <button
        ref={buttonRef}
        className="confirm-btn yes-btn"
        style={{ zIndex: 10 }}
      >
        Yes
      </button>
    )
  }

  return (
    <button
      ref={buttonRef}
      className="confirm-btn yes-btn dodge-btn-fixed"
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      style={{
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: 10,
        margin: 0,
      }}
    >
      Yes
    </button>
  )
}

export default DodgeButton
