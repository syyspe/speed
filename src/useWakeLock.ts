import { useEffect } from 'react'

function keepScreenOn() {
  // The browser releases the lock when the app is hidden, and refuses a new one.
  if (document.visibilityState === 'hidden') return
  navigator.wakeLock.request('screen').then((lock) => {
    lock.addEventListener('release', keepScreenOn)
  })
}

/** Keeps the screen on for as long as the app is visible. */
export function useWakeLock() {
  useEffect(() => {
    keepScreenOn()
    document.addEventListener('visibilitychange', keepScreenOn)
    return () => document.removeEventListener('visibilitychange', keepScreenOn)
  }, [])
}
