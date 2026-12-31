import { useEffect, useState } from 'react'

const staleAfterMs = 3000

/**
 * The GPS speed in metres per second, or null when there is no fresh reading,
 * and whether the rider has denied access to the location.
 */
export function useSpeed() {
  const [speed, setSpeed] = useState<number | null>(null)
  const [isDenied, setIsDenied] = useState(false)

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

    // Any other error means no readings, which the timer already covers.
    function checkDenied(error: GeolocationPositionError) {
      if (error.code === error.PERMISSION_DENIED) setIsDenied(true)
    }

    const options = { enableHighAccuracy: true, maximumAge: 0 }
    const watchId = navigator.geolocation.watchPosition(showReading, checkDenied, options)
    // iOS pauses timers in the background, so the timer can't be trusted there.
    document.addEventListener('visibilitychange', clearSpeed)

    return () => {
      navigator.geolocation.clearWatch(watchId)
      document.removeEventListener('visibilitychange', clearSpeed)
      window.clearTimeout(staleTimer)
    }
  }, [])

  return { speed, isDenied }
}
