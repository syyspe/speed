import { formatSpeed } from './speed.ts'
import { useSpeed } from './useSpeed.ts'

function App() {
  const speed = formatSpeed(useSpeed())

  return <main>{speed}</main>
}

export default App
