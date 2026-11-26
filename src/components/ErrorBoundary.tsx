import { Component, type ReactNode } from 'react'

const describe = (e: unknown) => {
  const err = e instanceof Error ? `${e.name}: ${e.message}\n${(e.stack ?? '').split('\n').slice(1, 6).join('\n')}` : String(e)
  return `${location.pathname}${location.search}\n${navigator.userAgent}\n\n${err}`
}

/** 렌더링 중 오류가 나도 하얀 화면 대신 안내와 복구 버튼을 보여준다 */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: unknown }> {
  state = { error: null as unknown }

  static getDerivedStateFromError(error: unknown) {
    return { error }
  }

  componentDidCatch(error: unknown) {
    console.error('[app] 렌더링 오류', error)
  }

  private recover = async () => {
    try {
      const regs = (await navigator.serviceWorker?.getRegistrations()) ?? []
      await Promise.all(regs.map((r) => r.unregister()))
      const keys = (await window.caches?.keys()) ?? []
      await Promise.all(keys.map((k) => caches.delete(k)))
    } catch {
      // 정리에 실패해도 새로고침은 한다
    }
    location.reload()
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 px-6 text-center">
        <p className="text-5xl">🫕</p>
        <h1 className="mt-2 text-xl font-bold">화면을 불러오다 문제가 생겼어요</h1>
        <p className="text-sm text-muted">예전 버전이 남아 있을 수 있어요. 아래 버튼을 누르면 정리하고 다시 열어요.</p>
        <button onClick={this.recover} className="mt-4 rounded-full bg-chili px-5 py-2.5 text-sm font-bold text-white">
          다시 불러오기
        </button>
        <a href="/" className="mt-1 text-sm text-muted underline">
          처음 화면으로
        </a>
        <details className="mt-6 w-full max-w-md text-left text-xs text-muted">
          <summary className="cursor-pointer text-center">오류 내용 보기 (문의할 때 복사해 주세요)</summary>
          <pre className="mt-2 overflow-x-auto rounded-xl bg-surface-2 p-3 whitespace-pre-wrap break-all select-all">
            {describe(this.state.error)}
          </pre>
        </details>
      </div>
    )
  }
}
