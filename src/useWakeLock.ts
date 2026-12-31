import { useEffect, useState } from 'react'

type RefusedListener = (isRefused: boolean) => void

function keepScreenOn(onResult: RefusedListener) {
  // The browser releases the lock when the app is hidden, and refuses a new one.
  if (document.visibilityState === 'hidden') return
  navigator.wakeLock.request('screen').then(
    (lock) => {
      onResult(false)
      lock.addEventListener('release', () => keepScreenOn(onResult))
    },
    () => onResult(true),
  )
}

/**
 * Keeps the screen on for as long as the app is visible. If the browser refuses,
 * `isRefused` is true and `retry` asks again; call it from a tap.
 */
export function useWakeLock() {
  const [isRefused, setIsRefused] = useState(false)
  const retry = () => keepScreenOn(setIsRefused)

  useEffect(() => {
    const requestLock = () => keepScreenOn(setIsRefused)
    requestLock()
    document.addEventListener('visibilitychange', requestLock)
    return () => document.removeEventListener('visibilitychange', requestLock)
  }, [])

  return { isRefused, retry }
}
