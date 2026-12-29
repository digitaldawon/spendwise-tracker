import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Keep the browser chrome theme in sync with the shared stylesheet.
const themeColor = getComputedStyle(document.documentElement).getPropertyValue('--color-brand-900').trim()
if (themeColor) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
