import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { ToastProvider } from './Toast'

const NAV = [
  { to: '/', label: '소스 도감', icon: '🍲' },
  { to: '/my/new', label: '만들기', icon: '🥣' },
  { to: '/my', label: '내 소스', icon: '⭐' },
  { to: '/tips', label: '꿀팁', icon: '🍯' },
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
      <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <NavLink to="/" className="flex items-center gap-2 font-extrabold tracking-tight">
            <img src="/logo.svg" alt="" className="h-8 w-8" />
            <span className="text-lg">Hi! 훠궈</span>
            <span className="hidden text-xs font-medium text-muted sm:inline">훠궈 소스 도감</span>
          </NavLink>
          <nav className="hidden gap-1 lg:flex">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to !== '/tips'}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-chili text-white' : 'text-muted hover:bg-surface-2 hover:text-ink'}`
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

      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur lg:hidden">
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
              <span className="text-xl leading-none">{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </ToastProvider>
  )
}
