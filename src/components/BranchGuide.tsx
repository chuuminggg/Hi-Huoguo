import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { YONGGA_BRANCHES } from '../data/branches'
import { enterLandscape, fetchBranchLayout, loadBranch, missingIn, saveBranch, stepName, toSteps, type LayoutState } from '../lib/branchLayout'
import type { RecipeItem } from '../types'

/** 레시피 상세의 "지점별 소스바 만들기" 카드. 실제 안내는 /sauce/:id/bar/:branch 페이지에서 한다 */
export default function BranchGuide({ recipeId, items }: { recipeId: string; items: RecipeItem[] }) {
  const nav = useNavigate()
  const steps = useMemo(() => toSteps(items), [items])
  const [branch, setBranch] = useState(loadBranch)
  const [state, setState] = useState<LayoutState | null>(null)

  useEffect(() => {
    if (!branch) return
    let alive = true
    setState({ status: 'loading' })
    fetchBranchLayout(branch, steps).then((s) => alive && setState(s))
    return () => {
      alive = false
    }
  }, [branch, steps])

  const pick = (id: string) => {
    setBranch(id)
    saveBranch(id)
  }

  const layouts = state?.status === 'ready' ? state.layouts : []
  const ready = branch && layouts.length > 0

  const start = () => {
    void enterLandscape()
    nav(`/sauce/${recipeId}/bar/${branch}`, { state: { fromRecipe: true } })
  }

  return (
    <section className="rounded-3xl border border-line bg-surface p-4 sm:p-5">
      <h2 className="text-lg font-bold">📍 지점별 소스바 만들기</h2>
      <p className="text-sm text-muted">지점을 고르면 그 매장 소스바 배치대로 담는 순서를 알려드려요</p>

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

      {branch &&
        (!state || state.status === 'loading' ? (
          <div className="mt-3 h-12 animate-pulse rounded-2xl bg-surface-2" />
        ) : state.status === 'error' ? (
          <p className="mt-3 rounded-2xl bg-surface-2 px-4 py-3 text-sm text-muted">⚠️ 소스바 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
        ) : layouts.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-broth-soft px-4 py-3 text-sm">
            🛠️ <b>아직 등록되지 않은 지점이에요.</b> 아래 체크리스트로 담아 주세요.
          </p>
        ) : (
          <ul className="mt-3 grid gap-1.5">
            {layouts.map((l) => {
              const miss = missingIn(l, steps)
              return (
                <li key={l.locationId} className="flex flex-wrap items-baseline gap-x-2 rounded-2xl bg-surface-2 px-3.5 py-2 text-sm">
                  <span className="font-bold">{l.locationName}</span>
                  {miss.length === 0 ? (
                    <span className="text-ok">재료 전부 있어요</span>
                  ) : (
                    <span className="text-chili">{miss.map(stepName).join(', ')} 없음</span>
                  )}
                </li>
              )
            })}
          </ul>
        ))}

      <button
        type="button"
        disabled={!ready}
        onClick={start}
        className="mt-3 w-full rounded-2xl bg-chili px-4 py-3 text-sm font-bold text-white transition active:scale-[0.98] disabled:opacity-40"
      >
        소스바 기준 안내 ↻
      </button>
      {ready && <p className="mt-1.5 text-center text-xs text-muted">휴대폰은 가로 화면으로 펼쳐져요</p>}
    </section>
  )
}
