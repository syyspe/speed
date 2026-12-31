import { useEffect, useState } from 'react'

/** The GPS speed in metres per second, or null when there is no reading. */
export function useSpeed(): number | null {
  const [speed, setSpeed] = useState<number | null>(null)

  useEffect(() => {
    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {
        const hasSpeed = coords.speed !== null && coords.speed >= 0
        setSpeed(hasSpeed ? coords.speed : null)
      },
      undefined,
      { enableHighAccuracy: true, maximumAge: 0 },
    )
    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

  return speed
}
