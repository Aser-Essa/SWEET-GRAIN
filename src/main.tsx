import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

document.documentElement.classList.add('h-full', 'antialiased')
document.body.classList.add('min-h-full', 'flex', 'flex-col', 'font-body', 'bg-cream', 'text-dark')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
