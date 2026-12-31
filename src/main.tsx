import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { LanguageProvider } from './i18n/LanguageContext'
import { AuthProvider } from './lib/auth'

// Ловушка ошибок: если что-то упадёт при загрузке, покажем текст на экране
window.addEventListener('error', (event) => {
  const root = document.getElementById('root')
  if (root) {
    root.innerHTML = `
      <div style="padding: 20px; color: red; background: #000; min-height: 100vh;">
        <h2>Ошибка загрузки сайта</h2>
        <p><strong>Файл:</strong> ${event.filename}</p>
        <p><strong>Строка:</strong> ${event.lineno}</p>
        <p><strong>Сообщение:</strong> ${event.message}</p>
        <pre style="white-space: pre-wrap; font-size: 12px;">${event.error?.stack || ''}</pre>
      </div>
    `
  }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </LanguageProvider>
  </StrictMode>,
)
