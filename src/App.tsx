import './App.css'
import { formatSpeed } from './speed.ts'
import { useSpeed } from './useSpeed.ts'
import { useWakeLock } from './useWakeLock.ts'

// The box around the digits, in units of 1/100 of the font size.
const digitWidth = 70
const digitHeight = 74

function Digits({ text }: { text: string }) {
  // One and two digits share a size, so it only changes at 100 km/h.
  const width = digitWidth * Math.max(text.length, 2)

  return (
    <svg
      className="digits"
      viewBox={`0 0 ${width} ${digitHeight}`}
      role="img"
      aria-label={`${text} km/h`}
    >
      <text x={width / 2} y={digitHeight - 1}>
        {text}
      </text>
    </svg>
  )
}

function App() {
  const { speed, isDenied } = useSpeed()
  const { isRefused, retry } = useWakeLock()

  if (isDenied) {
    return (
      <main>
        <p className="denied">
          Speed needs your location. Allow it in Settings &gt; Privacy &amp; Security &gt;
          Location Services &gt; Safari Websites, then reopen the app.
        </p>
      </main>
    )
  }

  return (
    <main>
      <Digits text={formatSpeed(speed)} />
      {isRefused && (
        <button type="button" className="tap-line" onClick={retry}>
          Tap to keep the screen on
        </button>
      )}
    </main>
  )
}

export default App
