import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import BarMap from '../components/BarMap'
import { YONGGA_BRANCHES } from '../data/branches'
import { RECIPE_MAP } from '../data/recipes'
import {
  barKey,
  exitLandscape,
  fetchBranchLayout,
  missingIn,
  saveBranch,
  slotOf,
  sortBySide,
  stepName,
  toSteps,
  type LayoutState,
  type Side,
} from '../lib/branchLayout'
import { formatItem } from '../lib/format'
import NotFound from './NotFound'

/**
 * /sauce/:id/bar/:branch?loc=A&side=left
 * 지점 소스바 배치대로 한 재료씩 짚어주는 가로 화면 안내 페이지 (사이트 헤더 없이 전체 화면)
 */
export default function BarGuide() {
  const { id = '', branch = '' } = useParams()
  const r = RECIPE_MAP.get(id)
  const b = YONGGA_BRANCHES.find((x) => x.id === branch)
  if (!r || r.brand !== 'yongga' || !b) return <NotFound />
  return <Guide key={`${id}/${branch}`} recipeId={id} />
}

function Guide({ recipeId }: { recipeId: string }) {
  const { branch = '' } = useParams()
  const nav = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const recipe = RECIPE_MAP.get(recipeId)!
  const branchName = YONGGA_BRANCHES.find((x) => x.id === branch)!.name
  const steps = useMemo(() => toSteps(recipe.items), [recipe.items])
  const [state, setState] = useState<LayoutState>({ status: 'loading' })
  const [i, setI] = useState(0)

  useEffect(() => {
    saveBranch(branch)
    let alive = true
    fetchBranchLayout(branch, steps).then((s) => alive && setState(s))
    return () => {
      alive = false
    }
  }, [branch, steps])

  // 화면 꺼짐 방지 + 뒤 페이지 스크롤 잠금. 나갈 때 전체 화면·가로 고정을 푼다
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    let lock: { release: () => Promise<void> } | null = null
    const n = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }
    n.wakeLock?.request('screen').then((l) => (lock = l), () => {})
    return () => {
      document.body.style.overflow = prev
      lock?.release().catch(() => {})
      exitLandscape()
    }
  }, [])

  const close = () => {
    exitLandscape()
    if ((location.state as { fromRecipe?: boolean } | null)?.fromRecipe) nav(-1)
    else nav(`/sauce/${recipeId}`, { replace: true })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const layouts = state.status === 'ready' ? state.layouts : []
  const locParam = params.get('loc')
  const barIdx = Math.max(0, layouts.findIndex((l, k) => barKey(l, k) === locParam))
  const bar = layouts[barIdx]
  const sideParam = params.get('side')
  const side: Side | null = sideParam === 'left' || sideParam === 'right' ? sideParam : null

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params)
    next.set(k, v)
    setParams(next, { replace: true, state: location.state })
    setI(0)
  }

  const ordered = bar && side ? sortBySide(steps, bar, side) : steps
  const missing = bar ? missingIn(bar, steps) : []
  const started = !!(bar && side)
  const finished = started && i >= ordered.length
  const step = started && !finished ? ordered[i] : undefined
  const done = new Set(ordered.slice(0, i).map((s) => s.categoryId).filter(Boolean) as string[])

  return (
    <div className="landscape-stage z-50 flex flex-col bg-bg text-ink" role="dialog" aria-modal="true" aria-label={`${branchName} 소스바 안내`}>
      <header className="stage-x flex shrink-0 items-center gap-2.5 border-b border-line bg-surface py-1.5">
        <button type="button" onClick={close} aria-label="닫기" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-bold">
          ✕
        </button>
        <p className="max-w-[45%] min-w-0 truncate text-sm font-extrabold">
          {branchName} · {recipe.name}
        </p>
        <div className="h-1.5 min-w-8 flex-1 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full bg-chili transition-all" style={{ width: started ? `${(Math.min(i, ordered.length) / ordered.length) * 100}%` : '0%' }} />
        </div>
        <span className="shrink-0 text-sm font-extrabold text-chili tabular-nums">
          {started ? Math.min(i + 1, ordered.length) : 0} / {steps.length}
        </span>
      </header>

      {state.status !== 'ready' || !bar ? (
        <main className="grid flex-1 place-items-center p-4 text-center text-sm text-muted">
          {state.status === 'loading' ? (
            <div className="h-24 w-full max-w-xl animate-pulse rounded-2xl bg-surface-2" />
          ) : state.status === 'error' ? (
            '⚠️ 소스바 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'
          ) : (
            '🛠️ 아직 등록되지 않은 지점이에요. 레시피 페이지의 체크리스트로 담아 주세요.'
          )}
        </main>
      ) : (
        <>
          <div className="stage-x no-scrollbar flex shrink-0 items-center gap-x-4 overflow-x-auto border-b border-line bg-surface py-1">
            {layouts.length > 1 && (
              <Group label="현재 위치">
                {layouts.map((l, k) => (
                  <Pill key={l.locationId} on={k === barIdx} onClick={() => setParam('loc', barKey(l, k))}>
                    {l.locationName}
                  </Pill>
                ))}
              </Group>
            )}
            <Group label="서있는 위치">
              <Pill dark on={side === 'left'} onClick={() => setParam('side', 'left')}>
                왼쪽 →
              </Pill>
              <Pill dark on={side === 'right'} onClick={() => setParam('side', 'right')}>
                ← 오른쪽
              </Pill>
            </Group>
          </div>

          <main className="stage-x flex min-h-0 flex-1 flex-col justify-center overflow-y-auto py-1.5">
            <div className="mx-auto w-full max-w-5xl">
              {finished ? (
                <div className="text-center">
                  <div className="text-4xl">🎉</div>
                  <p className="mt-2 text-xl font-extrabold">소스 완성!</p>
                  <p className="mt-0.5 text-sm text-muted">잘 섞어서 맛있게 드세요</p>
                  <div className="mt-4 flex justify-center gap-2">
                    <button type="button" onClick={() => setI(0)} className="rounded-2xl border border-line px-5 py-2.5 text-sm font-bold">
                      처음부터 다시
                    </button>
                    <button type="button" onClick={close} className="rounded-2xl bg-chili px-5 py-2.5 text-sm font-bold text-white">
                      레시피로 돌아가기
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {missing.length > 0 && (
                    <p className="mb-1 text-[11px] leading-snug font-bold text-chili">
                      ⚠️ 이 위치 소스바에 없는 소스: {missing.map(stepName).join(', ')}
                      <span className="font-medium text-muted"> · {layouts.length > 1 ? '다른 위치를 선택해보시거나, 직원에게 문의해주세요' : '직원에게 문의해주세요'}</span>
                    </p>
                  )}
                  <BarMap bar={bar} steps={ordered} current={step ? (step.categoryId ?? '__none__') : undefined} done={started ? done : undefined} />
                </>
              )}
            </div>
          </main>

          {!finished && (
            <footer className="stage-x stage-b shrink-0 border-t border-line bg-surface pt-1.5">
              <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
                {step ? (
                  <>
                    <div className="flex shrink-0 gap-2">
                      {i > 0 && (
                        <button type="button" onClick={() => setI(i - 1)} className="rounded-full border border-line px-4 py-2 text-sm font-bold">
                          이전
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setI(i + 1)}
                        className="rounded-full bg-chili px-6 py-2 text-sm font-extrabold text-white shadow-lg active:scale-[0.98]"
                      >
                        {i === ordered.length - 1 ? '완료' : '다음'}
                      </button>
                    </div>
                    <div className="flex min-w-0 items-center gap-2 text-right">
                      <span className="min-w-0">
                        <span className="block truncate text-lg leading-tight font-extrabold">{stepName(step)}</span>
                        {!slotOf(bar, step.categoryId) && (
                          <span className="block truncate text-[11px] text-chili">이 소스바에 없어요 · 다른 소스바나 직원에게 문의</span>
                        )}
                      </span>
                      <span className="shrink-0 rounded-2xl border border-chili/30 bg-chili-soft px-3 py-1 text-lg font-extrabold text-chili">{formatItem(step.item)}</span>
                    </div>
                  </>
                ) : (
                  <p className="w-full py-1 text-center text-sm font-bold text-muted">서있는 위치를 선택하면 담는 순서를 시작해요</p>
                )}
              </div>
            </footer>
          )}
        </>
      )}
    </div>
  )
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <span className="flex items-center gap-1 text-xs font-bold whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-chili" />
        {label}
      </span>
      {children}
    </div>
  )
}

function Pill({ on, dark, onClick, children }: { on: boolean; dark?: boolean; onClick: () => void; children: ReactNode }) {
  const active = dark ? 'border-ink bg-ink text-bg' : 'border-chili bg-chili text-white'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition ${on ? active : 'border-line bg-surface-2 text-muted hover:text-ink'}`}
    >
      {children}
    </button>
  )
}
