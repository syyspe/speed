import { expect, test } from 'vitest'
import { formatSpeed } from './speed.ts'

test('formatSpeed converts m/s to whole km/h', () => {
  expect(formatSpeed(0)).toBe('0')
  expect(formatSpeed(12.5)).toBe('45')
})

test('formatSpeed shows -- when there is no speed', () => {
  expect(formatSpeed(null)).toBe('--')
})
