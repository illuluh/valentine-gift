import { useRef, useCallback, useEffect } from 'react'

function useAudio() {
  const userHasInteracted = useRef(false)

  useEffect(() => {
    const unlock = () => {
      userHasInteracted.current = true
    }
    document.addEventListener('click', unlock, { once: true })
    document.addEventListener('touchstart', unlock, { once: true })
    document.addEventListener('mouseover', unlock, { once: true })

    return () => {
      document.removeEventListener('click', unlock)
      document.removeEventListener('touchstart', unlock)
      document.removeEventListener('mouseover', unlock)
    }
  }, [])

  const play = useCallback((src, { overlap = false, loop = false } = {}) => {
    if (!userHasInteracted.current) return null

    const audio = new Audio(src)
    audio.loop = loop

    if (overlap) {
      audio.volume = Math.max(0.3, Math.random() * 0.7)
      audio.play().catch(() => { })
      audio.addEventListener('ended', () => {
        audio.src = ''
      })
      return null
    } else {
      audio.play().catch(() => { })
      return audio
    }
  }, [])

  const stop = useCallback((audioRef) => {
    if (audioRef && audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
  }, [])

  return { play, stop }
}

export default useAudio
