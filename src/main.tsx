import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { MotionGlobalConfig } from 'framer-motion'

// Calm screens: nothing animates. Changes appear at once, only when something is pressed.
MotionGlobalConfig.skipAnimations = true

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)