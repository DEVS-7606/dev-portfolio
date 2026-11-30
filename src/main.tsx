import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/jetbrains-mono'
import 'lenis/dist/lenis.css'
import './index.css'
import { ReactLenis } from 'lenis/react'
import App from './App.tsx'
import { ThemeProvider } from './contexts/ThemeContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ReactLenis
      root
      options={{
        // Normal wheel/trackpad scrolling: quick, lightly smoothed.
        lerp: 0.1,
        // Clicks on in-page links (desktop navbar, mobile menu, logo, hero
        // scroll indicator): a slower, floatier glide to the section.
        anchors: { lerp: 0.04 },
        autoRaf: true,
      }}
    />
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
