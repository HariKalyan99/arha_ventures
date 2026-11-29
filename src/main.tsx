import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './styles/globals.css'
import App from './App'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { initScrollDriver } from './lib/scroll'

/* Magical Works: pick native vs Lenis before any ScrollTrigger is created. */
initScrollDriver()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary variant="page">
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)
