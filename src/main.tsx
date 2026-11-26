import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import './index.css'

declare global {
  interface Window {
    __bootOk?: () => void
  }
}

registerSW({ immediate: true })

// 새 배포 뒤 예전 청크를 못 받아오면 한 번 새로고침해서 최신 버전으로
window.addEventListener('vite:preloadError', () => location.reload())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)

// 첫 화면이 실제로 그려진 뒤 index.html의 로딩 안내/자동 복구 타이머를 끈다
requestAnimationFrame(() => window.__bootOk?.())
