import type { BarLayout, Slot } from '../data/branches'
import type { GuideStep } from '../lib/branchLayout'
import { formatItem } from '../lib/format'

/**
 * 소스바 평면도 (위: 병, 아래: 접시 2줄 + 양 끝 큰 통).
 * current가 없으면 레시피 재료 칸을 양과 함께 강조하고,
 * current가 있으면 그 칸만 크게, done 칸은 ✓로 표시한다.
 *
 * 항상 부모 폭에 꼭 맞게 그린다(가로 스크롤 없음). 칸 높이·글자 크기는
 * .landscape-stage 컨테이너 크기에 비례한다 (index.css의 .bar-cell 참고).
 */
export default function BarMap({ bar, steps, current, done }: { bar: BarLayout; steps: GuideStep[]; current?: string; done?: Set<string> }) {
  const used = new Set(steps.map((s) => s.categoryId).filter(Boolean) as string[])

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
        className={`bar-cell flex h-full flex-col items-center justify-center ${bottle ? 'rounded-full' : 'rounded-xl'} border px-0.5 text-center transition ${
          isCur
            ? 'relative z-10 scale-105 border-chili bg-chili text-white shadow-lg'
            : isDone
              ? 'border-ok/50 bg-ok/10 text-ok'
              : isUsed
                ? 'border-chili/40 bg-chili-soft text-ink'
                : 'border-line bg-surface-2 text-muted'
        } ${dim ? 'opacity-45' : ''}`}
      >
        <span className="leading-tight font-bold [overflow-wrap:anywhere]">{slot.sauceName}</span>
        {isUsed && current === undefined && <span className="bar-cell-sub font-semibold text-chili">{amountOf(slot)}</span>}
        {isDone && <span className="bar-cell-sub">✓</span>}
      </div>
    )
  }

  const normal = bar.dishSlots.filter((s) => s.size !== 'large')
  const left = bar.dishSlots.find((s) => s.size === 'large' && s.col <= 0)
  const right = bar.dishSlots.find((s) => s.size === 'large' && s.col > 0)
  const row = (r: number) => normal.filter((s) => (s.row ?? 0) === r).sort((a, b) => a.col - b.col)
  const cols = Math.max(bar.maxDishCols, row(0).length, row(1).length, 1)
  const template = [left && 'minmax(0,1.3fr)', `repeat(${cols}, minmax(0,1fr))`, right && 'minmax(0,1.3fr)'].filter(Boolean).join(' ')
  const off = left ? 2 : 1
  const bottles = [...bar.bottleSlots].sort((a, b) => a.col - b.col)

  return (
    <div className="rounded-2xl border border-line bg-surface p-1.5 sm:p-2">
      {bottles.length > 0 && (
        <>
          <div className="flex gap-1 pb-1.5">
            {bottles.map((s) => (
              <div key={`b-${s.col}-${s.sauceId}`} className="min-w-0 flex-[0_1_5.5rem]">
                {cell(s, true)}
              </div>
            ))}
          </div>
          <div className="mb-1.5 border-t border-line" />
        </>
      )}
      <div className="grid gap-1" style={{ gridTemplateColumns: template, gridTemplateRows: 'repeat(2, auto)' }}>
        {left && <div style={{ gridRow: '1 / span 2', gridColumn: 1 }}>{cell(left)}</div>}
        {[0, 1].map((r) =>
          row(r).map((s, i) => (
            <div key={`d${r}-${s.col}-${s.sauceId}`} className="min-w-0" style={{ gridRow: r + 1, gridColumn: i + off }}>
              {cell(s)}
            </div>
          )),
        )}
        {right && <div style={{ gridRow: '1 / span 2', gridColumn: off + cols }}>{cell(right)}</div>}
      </div>
    </div>
  )
}
