import { createRoot } from 'react-dom/client'
import '@fontsource/pixelify-sans/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import App from './ui/App'
import './ui/game.css'

createRoot(document.getElementById('root')!).render(<App />)
