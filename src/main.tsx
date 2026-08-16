import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'

// Apply persisted theme before first paint to avoid a flash of the wrong theme.
try {
  const theme = localStorage.getItem('sci-calc:theme')
  if (theme === 'dark') {
    document.documentElement.classList.add('dark')
  }
} catch {
  // ignore
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
