import { expect, test } from 'vitest'
import { hasStoodStill, updateAnchor } from './standstill.ts'

const metresPerDegree = 111_320
// At 60° north, a degree of longitude is half as long as a degree of latitude.
const startLatitude = 60
const startLongitude = 25

function reading(seconds: number, { north = 0, east = 0, accuracy = 5 } = {}) {
  const coords = {
    latitude: startLatitude + north / metresPerDegree,
    longitude: startLongitude + east / (metresPerDegree / 2),
    accuracy,
  }
  return { coords, timestamp: seconds * 1000 } as GeolocationPosition
}

/** Whether the phone has stood still, after each of the readings. */
function standstills(readings: GeolocationPosition[]) {
  let anchor: GeolocationPosition | null = null
  return readings.map((reading) => {
    anchor = updateAnchor(anchor, reading)
    return hasStoodStill(anchor, reading)
  })
}

test('has stood still after 2 seconds in one place', () => {
  const readings = [reading(0), reading(1, { north: 4 }), reading(2), reading(3)]
  expect(standstills(readings)).toEqual([false, false, true, true])
})

test('has not stood still before 2 seconds', () => {
  const readings = [reading(0), reading(1.9), reading(2)]
  expect(standstills(readings)).toEqual([false, false, true])
})

test('moving more than 5 metres starts again', () => {
  const readings = [reading(0), reading(2, { north: 6 }), reading(4, { north: 6 })]
  expect(standstills(readings)).toEqual([false, false, true])
})

test('east-west movement counts too', () => {
  const readings = [reading(0), reading(2, { east: 4 }), reading(3, { east: 6 })]
  expect(standstills(readings)).toEqual([false, true, false])
})

test('a weak signal is never a standstill', () => {
  const weak = { accuracy: 21 }
  const readings = [reading(0), reading(2, weak), reading(4, weak), reading(5), reading(7)]
  expect(standstills(readings)).toEqual([false, false, false, false, true])
})
