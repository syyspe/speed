import { useEffect, useState } from 'react'

const staleAfterMs = 3000

/** The GPS speed in metres per second, or null when there is no fresh reading. */
export function useSpeed(): number | null {
  const [speed, setSpeed] = useState<number | null>(null)

  useEffect(() => {
    let staleTimer: number | undefined

    function clearSpeed() {
      setSpeed(null)
    }

    function showReading({ coords }: GeolocationPosition) {
      if (coords.speed === null || coords.speed < 0) return
      setSpeed(coords.speed)
      window.clearTimeout(staleTimer)
      staleTimer = window.setTimeout(clearSpeed, staleAfterMs)
    }

    const watchId = navigator.geolocation.watchPosition(showReading, undefined, {
      enableHighAccuracy: true,
      maximumAge: 0,
    })
    // iOS pauses timers in the background, so the timer can't be trusted there.
    document.addEventListener('visibilitychange', clearSpeed)

    return () => {
      navigator.geolocation.clearWatch(watchId)
      document.removeEventListener('visibilitychange', clearSpeed)
      window.clearTimeout(staleTimer)
    }
  }, [])

  return speed
}
