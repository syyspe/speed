import { renderToString } from 'react-dom/server'
import { expect, test } from 'vitest'
import App from './App.tsx'

test('shows -- before the first reading', () => {
  expect(renderToString(<App />)).toContain('>--<')
})
