import { useEffect, useState } from 'react'
import { hasStoodStill, updateAnchor } from './standstill.ts'

const staleAfterMs = 3000

/**
 * The GPS speed in metres per second, or null when there is no fresh reading,
 * and whether the rider has denied access to the location. A reading without a
 * speed counts as 0 if the phone has stood still, and is ignored otherwise.
 */
export function useSpeed() {
  const [speed, setSpeed] = useState<number | null>(null)
  const [isDenied, setIsDenied] = useState(false)

  useEffect(() => {
    let staleTimer: number | undefined
    let anchor: GeolocationPosition | null = null

    function clearSpeed() {
      setSpeed(null)
    }

    function showReading(reading: GeolocationPosition) {
      anchor = updateAnchor(anchor, reading)
      const { coords } = reading
      if (coords.speed !== null && coords.speed >= 0) showSpeed(coords.speed)
      else if (hasStoodStill(anchor, reading)) showSpeed(0)
    }

    function showSpeed(metresPerSecond: number) {
      setSpeed(metresPerSecond)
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
