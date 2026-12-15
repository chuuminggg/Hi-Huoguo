import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, type JSX } from 'react'
import { ToastProvider } from './Toast'

// 탭바 아이콘: 24px 선 아이콘 (stroke = currentColor)
const ICONS: Record<string, JSX.Element> = {
  book: <path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5m0-15v15m0 0A1.5 1.5 0 0 0 6.5 21H19M9 7.5h6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  star: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />,
  note: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5" />,
}
const NAV = [
  { to: '/', label: '소스 도감', icon: 'book' },
  { to: '/my/new', label: '만들기', icon: 'plus' },
  { to: '/my', label: '내 소스', icon: 'star' },
  { to: '/tips', label: '꿀팁', icon: 'note' },
]

export default function Layout() {
  const { pathname } = useLocation()
  // 중괄호 필수: 최신 Chrome은 scrollTo가 Promise를 돌려주는데, 그대로 반환하면
  // React가 정리(cleanup) 함수로 알고 호출하다 "is not a function"으로 화면이 죽는다
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <ToastProvider>
      <header className="sticky top-0 z-30 border-b border-line bg-bg">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <NavLink to="/" className="flex items-center gap-2 font-extrabold tracking-tight">
            <img src="/logo.svg" alt="" className="h-7 w-7" />
            <span className="text-lg">Hi! 훠궈</span>
          </NavLink>
          <nav className="hidden h-full gap-6 lg:flex">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to !== '/tips'}
                className={({ isActive }) =>
                  `flex items-center border-b-2 pt-0.5 text-sm font-semibold transition-colors ${isActive ? 'border-chili text-ink' : 'border-transparent text-muted hover:text-ink'}`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-4 pb-28 lg:pb-16">
        <Outlet />
      </main>

      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to !== '/tips'}
              className={({ isActive }) =>
                `flex h-[60px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${isActive ? 'text-chili' : 'text-muted'}`
              }
            >
              <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                {ICONS[n.icon]}
              </svg>
              {n.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </ToastProvider>
  )
}
