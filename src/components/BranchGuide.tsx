import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { YONGGA_BRANCHES, type BarLayout, type Slot } from '../data/branches'
import { INGREDIENT_MAP } from '../data/ingredients'
import { fetchBranchLayout, slotOf, sortBySide, toSteps, type GuideStep, type LayoutState, type Side } from '../lib/branchLayout'
import { formatItem } from '../lib/format'
import type { RecipeItem } from '../types'

const BRANCH_KEY = 'hh:yongga-branch'

function loadBranch() {
  try {
    const v = localStorage.getItem(BRANCH_KEY)
    return v && YONGGA_BRANCHES.some((b) => b.id === v) ? v : ''
  } catch {
    return ''
  }
}

const nameOf = (s: GuideStep) => INGREDIENT_MAP.get(s.item.id)?.name ?? s.item.id

/** 용가 지점을 고르면 그 매장 소스바 배치에 맞춰 담는 순서를 안내한다 */
export default function BranchGuide({ items }: { items: RecipeItem[] }) {
  const steps = useMemo(() => toSteps(items), [items])
  const [branch, setBranch] = useState(loadBranch)
  const [state, setState] = useState<LayoutState | null>(null)
  const [barIdx, setBarIdx] = useState(0)
  const [side, setSide] = useState<Side | null>(null)
  const [following, setFollowing] = useState(false)

  useEffect(() => {
    if (!branch) return
    let alive = true
    setState({ status: 'loading' })
    setBarIdx(0)
    setSide(null)
    fetchBranchLayout(branch, steps).then((s) => alive && setState(s))
    return () => {
      alive = false
    }
  }, [branch, steps])

  const pick = (id: string) => {
    setBranch(id)
    try {
      localStorage.setItem(BRANCH_KEY, id)
    } catch {
      /* 저장 안 돼도 동작에는 문제없음 */
    }
  }

  const layouts = state?.status === 'ready' ? state.layouts : []
  const bar = layouts[barIdx] ?? layouts[0]
  const ordered = bar && side ? sortBySide(steps, bar, side) : steps
  const missing = bar ? steps.filter((s) => !slotOf(bar, s.categoryId)) : []

  return (
    <section className="rounded-3xl border border-line bg-surface p-4 sm:p-5">
      <h2 className="text-center text-lg font-extrabold">{branch ? '이 지점 소스바 기준으로 안내할게요' : '“지금 어느 지점이세요?”'}</h2>
      <p className="mt-0.5 text-center text-sm text-muted">지점을 고르면 소스바 위치에 맞춰 담는 순서를 알려드려요</p>

      <div className="relative mt-3">
        <select
          value={branch}
          onChange={(e) => e.target.value && pick(e.target.value)}
          aria-label="용가훠궈 지점"
          className="w-full appearance-none rounded-2xl border border-line bg-surface-2 px-4 py-3 pr-10 text-sm font-semibold focus:border-chili focus:outline-none"
        >
          <option value="" disabled>
            지점을 선택하세요 (예: 강남, 명동...)
          </option>
          {YONGGA_BRANCHES.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted">▾</span>
      </div>

      <div className="mt-3">
        {!branch ? (
          <Notice icon="📍">지점을 선택하시면 소스바 위치 맞춤 가이드를 시작할 수 있어요</Notice>
        ) : !state || state.status === 'loading' ? (
          <div className="h-24 animate-pulse rounded-2xl bg-surface-2" />
        ) : state.status === 'error' ? (
          <Notice icon="⚠️">소스바 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</Notice>
        ) : !bar ? (
          <Notice icon="🛠️" warn>
            <b>아직 소스바 배치가 등록되지 않은 지점이에요</b>
            <br />
            아래 체크리스트로 담아 주세요.
          </Notice>
        ) : (
          <div className="grid gap-3">
            {layouts.length > 1 && (
              <Field label="소스바 위치 선택">
                <div className="flex flex-wrap gap-2">
                  {layouts.map((l, i) => (
                    <Chip key={l.locationId} on={i === barIdx} onClick={() => setBarIdx(i)}>
                      {l.locationName}
                    </Chip>
                  ))}
                </div>
              </Field>
            )}

            {missing.length > 0 && (
              <div className="rounded-2xl border border-chili/30 bg-chili-soft px-3.5 py-3">
                <p className="text-xs font-bold text-chili">⚠️ 이 위치 소스바에 없는 소스 ({missing.length}개)</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {missing.map((s) => (
                    <span key={s.item.id} className="rounded-full border border-chili/30 bg-surface px-2.5 py-1 text-xs font-bold text-chili">
                      {nameOf(s)}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-muted">
                  {layouts.length > 1 ? '다른 위치를 선택해보시거나, 직원에게 문의해주세요' : '직원에게 문의해주세요'}
                </p>
              </div>
            )}

            <BarMap bar={bar} steps={steps} />

            <Field label="서있는 위치 선택">
              <div className="grid grid-cols-2 gap-2">
                {(['left', 'right'] as const).map((s) => (
                  <Chip key={s} on={side === s} dark onClick={() => setSide(s)}>
                    {s === 'left' ? '왼쪽 →' : '← 오른쪽'}
                  </Chip>
                ))}
              </div>
            </Field>

            <button
              type="button"
              disabled={!side}
              onClick={() => setFollowing(true)}
              className="rounded-2xl bg-chili px-4 py-3 text-sm font-bold text-white transition active:scale-[0.98] disabled:opacity-40"
            >
              {side ? '소스바 따라 담기 시작' : '서있는 위치를 고르면 따라하기를 시작할 수 있어요'}
            </button>
          </div>
        )}
      </div>

      {following && bar && (
        <FollowAlong
          bar={bar}
          steps={ordered}
          title={`${YONGGA_BRANCHES.find((b) => b.id === branch)?.name ?? ''} · ${bar.locationName}`}
          onClose={() => setFollowing(false)}
        />
      )}
    </section>
  )
}

function Notice({ icon, warn, children }: { icon: string; warn?: boolean; children: ReactNode }) {
  return (
    <div className={`rounded-2xl border border-dashed p-5 text-center text-sm ${warn ? 'border-broth/50 bg-broth-soft' : 'border-line bg-surface-2 text-muted'}`}>
      <div className="text-2xl">{icon}</div>
      <p className="mt-1 leading-relaxed">{children}</p>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold">
        <span className="h-1.5 w-1.5 rounded-full bg-chili" />
        {label}
      </p>
      {children}
    </div>
  )
}

function Chip({ on, dark, onClick, children }: { on: boolean; dark?: boolean; onClick: () => void; children: ReactNode }) {
  const active = dark ? 'border-ink bg-ink text-bg' : 'border-chili bg-chili text-white'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${on ? active : 'border-line bg-surface-2 text-muted hover:text-ink'}`}
    >
      {children}
    </button>
  )
}

/** 소스바 평면도. steps에 있는 재료를 강조하고, current는 더 크게 표시한다 */
function BarMap({ bar, steps, current, done }: { bar: BarLayout; steps: GuideStep[]; current?: string; done?: Set<string> }) {
  const used = new Set(steps.map((s) => s.categoryId).filter(Boolean) as string[])
  const box = useRef<HTMLDivElement>(null)
  // 좁은 화면에서도 지금 담을 칸이 보이도록 가로 스크롤을 맞춘다
  useEffect(() => {
    box.current?.querySelectorAll('[data-current]').forEach((el, i) => i === 0 && el.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }))
  }, [current])
  const amountOf = (slot: Slot) => {
    const s = steps.find((x) => x.categoryId === slot.categoryId || x.categoryId === slot.sauceId)
    return s ? formatItem(s.item) : undefined
  }
  const cell = (slot: Slot, bottle = false) => {
    const key = slot.categoryId
    const isCur = current === key
    const isDone = done?.has(key)
    const isUsed = used.has(key) || used.has(slot.sauceId)
    const dim = current !== undefined ? !isCur && !isDone : !isUsed
    return (
      <div
        data-current={isCur || undefined}
        className={`flex min-h-12 flex-col items-center justify-center ${bottle ? 'rounded-full' : 'rounded-xl'} border px-1 py-1.5 text-center transition ${
          isCur
            ? 'z-10 scale-105 border-chili bg-chili text-white shadow-lg'
            : isDone
              ? 'border-ok/50 bg-ok/10 text-ok'
              : isUsed
                ? 'border-chili/40 bg-chili-soft text-ink'
                : 'border-line bg-surface-2 text-muted'
        } ${dim ? 'opacity-45' : ''}`}
      >
        <span className="text-[11px] leading-tight font-bold break-all">{slot.sauceName}</span>
        {isUsed && current === undefined && <span className="mt-0.5 text-[10px] font-semibold text-chili">{amountOf(slot)}</span>}
        {isDone && <span className="text-[10px]">✓</span>}
      </div>
    )
  }

  const normal = bar.dishSlots.filter((s) => s.size !== 'large')
  const left = bar.dishSlots.find((s) => s.size === 'large' && s.col <= 0)
  const right = bar.dishSlots.find((s) => s.size === 'large' && s.col > 0)
  const row = (r: number) => normal.filter((s) => (s.row ?? 0) === r).sort((a, b) => a.col - b.col)
  const cols = Math.max(bar.maxDishCols, row(0).length, row(1).length, 1)
  const template = [left && 'minmax(3.5rem,1.4fr)', `repeat(${cols}, minmax(3rem,1fr))`, right && 'minmax(3.5rem,1.4fr)'].filter(Boolean).join(' ')
  const off = left ? 2 : 1
  const bottles = [...bar.bottleSlots].sort((a, b) => a.col - b.col)

  return (
    <div ref={box} className="rounded-2xl border border-line bg-surface p-2.5">
      {bottles.length > 0 && (
        <>
          <p className="mb-1 text-[10px] font-bold text-muted">병</p>
          <div className="no-scrollbar flex gap-1 overflow-x-auto pb-2">
            {bottles.map((s) => (
              <div key={`b-${s.col}-${s.sauceId}`} className="w-14 shrink-0">
                {cell(s, true)}
              </div>
            ))}
          </div>
          <div className="my-1 border-t border-line" />
        </>
      )}
      <p className="mb-1 text-[10px] font-bold text-muted">접시</p>
      <div className="no-scrollbar grid gap-1 overflow-x-auto pb-1" style={{ gridTemplateColumns: template, gridTemplateRows: 'repeat(2, auto)' }}>
        {left && <div style={{ gridRow: '1 / span 2', gridColumn: 1 }} className="grid">{cell(left)}</div>}
        {[0, 1].map((r) =>
          row(r).map((s, i) => (
            <div key={`d${r}-${s.col}-${s.sauceId}`} style={{ gridRow: r + 1, gridColumn: i + off }}>
              {cell(s)}
            </div>
          )),
        )}
        {right && <div style={{ gridRow: '1 / span 2', gridColumn: off + cols }} className="grid">{cell(right)}</div>}
      </div>
    </div>
  )
}

/** 한 재료씩 소스바 위치를 짚어주는 전체 화면 따라하기 */
function FollowAlong({ bar, steps, title, onClose }: { bar: BarLayout; steps: GuideStep[]; title: string; onClose: () => void }) {
  const [i, setI] = useState(0)
  const finished = i >= steps.length
  const step = steps[i]
  const done = new Set(steps.slice(0, i).map((s) => s.categoryId).filter(Boolean) as string[])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    let lock: { release: () => Promise<void> } | null = null
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }
    nav.wakeLock?.request('screen').then((l) => (lock = l), () => {})
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      lock?.release().catch(() => {})
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg" role="dialog" aria-modal="true" aria-label="소스바 따라 담기">
      <header className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3">
        <button type="button" onClick={onClose} aria-label="닫기" className="grid h-9 w-9 place-items-center rounded-full bg-surface-2 font-bold">
          ✕
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{title}</p>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full bg-chili transition-all" style={{ width: `${(Math.min(i, steps.length) / steps.length) * 100}%` }} />
          </div>
        </div>
        <span className="text-sm font-extrabold text-chili tabular-nums">
          {Math.min(i + 1, steps.length)} / {steps.length}
        </span>
      </header>

      <main className="flex flex-1 flex-col justify-center overflow-y-auto px-4 py-4">
        <div className="mx-auto w-full max-w-2xl">
          {finished ? (
            <div className="text-center">
              <div className="text-5xl">🎉</div>
              <p className="mt-3 text-xl font-extrabold">소스 완성!</p>
              <p className="mt-1 text-sm text-muted">잘 섞어서 맛있게 드세요</p>
              <button type="button" onClick={onClose} className="mt-5 rounded-2xl bg-chili px-6 py-3 text-sm font-bold text-white">
                닫기
              </button>
            </div>
          ) : (
            <BarMap bar={bar} steps={steps} current={step.categoryId ?? '__none__'} done={done} />
          )}
        </div>
      </main>

      {!finished && step && (
        <footer className="pb-safe border-t border-line bg-surface px-4 py-3">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            <div className="flex gap-2">
              {i > 0 && (
                <button type="button" onClick={() => setI(i - 1)} className="rounded-full border border-line px-4 py-3 text-sm font-bold">
                  이전
                </button>
              )}
              <button type="button" onClick={() => setI(i + 1)} className="rounded-full bg-chili px-6 py-3 text-sm font-extrabold text-white shadow-lg active:scale-[0.98]">
                {i === steps.length - 1 ? '완료' : '다음'}
              </button>
            </div>
            <div className="flex min-w-0 items-center gap-2 text-right">
              <span className="min-w-0">
                <span className="block truncate text-lg font-extrabold">{nameOf(step)}</span>
                {!slotOf(bar, step.categoryId) && <span className="block text-[11px] text-chili">이 소스바에 없어요</span>}
              </span>
              <span className="shrink-0 rounded-2xl border border-chili/30 bg-chili-soft px-3 py-1.5 text-lg font-extrabold text-chili">{formatItem(step.item)}</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}
