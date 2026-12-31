import './App.css'
import { formatSpeed } from './speed.ts'
import { useSpeed } from './useSpeed.ts'

// The box around the digits, in units of 1/100 of the font size.
const digitWidth = 70
const digitHeight = 74

function App() {
  const speed = formatSpeed(useSpeed())
  // One and two digits share a size, so it only changes at 100 km/h.
  const width = digitWidth * Math.max(speed.length, 2)

  return (
    <main>
      <svg
        className="speed"
        viewBox={`0 0 ${width} ${digitHeight}`}
        role="img"
        aria-label={`${speed} km/h`}
      >
        <text x={width / 2} y={digitHeight - 1}>
          {speed}
        </text>
      </svg>
    </main>
  )
}

export default App
