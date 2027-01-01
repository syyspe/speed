const stillAfterMs = 2000
const maxDriftMetres = 5
const maxAccuracyMetres = 20

const metresPerDegree = 111_320

/**
 * The reading where the phone was last seen to arrive, or null when the signal
 * is too weak to tell. Call it with every reading, and the anchor it last gave.
 */
export function updateAnchor(
  anchor: GeolocationPosition | null,
  reading: GeolocationPosition,
): GeolocationPosition | null {
  if (reading.coords.accuracy > maxAccuracyMetres) return null
  if (anchor === null) return reading
  const hasMoved = distanceInMetres(anchor.coords, reading.coords) > maxDriftMetres
  return hasMoved ? reading : anchor
}

/** Whether the phone has been at the anchor long enough to be standing still. */
export function hasStoodStill(
  anchor: GeolocationPosition | null,
  reading: GeolocationPosition,
): boolean {
  if (anchor === null) return false
  return reading.timestamp - anchor.timestamp >= stillAfterMs
}

/** Treats the earth as flat, which is accurate enough for a few metres. */
function distanceInMetres(from: GeolocationCoordinates, to: GeolocationCoordinates) {
  const latitudeInRadians = (from.latitude * Math.PI) / 180
  const north = (to.latitude - from.latitude) * metresPerDegree
  const east = (to.longitude - from.longitude) * metresPerDegree * Math.cos(latitudeInRadians)
  return Math.hypot(north, east)
}
