import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/wix-madefor-display/700.css'
import '@fontsource/wix-madefor-display/800.css'
import '@fontsource/radio-canada-big/400.css'
import '@fontsource/radio-canada-big/500.css'
import '@fontsource/radio-canada-big/600.css'
import '@fontsource/radio-canada-big/700.css'
import '@fontsource/red-hat-mono/500.css'
import '@fontsource-variable/material-symbols-outlined/index.css'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import { SiteProvider } from './context/SiteData'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ErrorBoundary>
        <SiteProvider>
          <App />
        </SiteProvider>
      </ErrorBoundary>
    </BrowserRouter>
  </StrictMode>,
)
