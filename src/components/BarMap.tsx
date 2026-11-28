import { useEffect, useRef } from 'react'
import type { BarLayout, Slot } from '../data/branches'
import type { GuideStep } from '../lib/branchLayout'
import { formatItem } from '../lib/format'

/**
 * 소스바 평면도 (위: 병, 아래: 접시 2줄 + 양 끝 큰 통).
 * current가 없으면 레시피 재료 칸을 양과 함께 강조하고,
 * current가 있으면 그 칸만 크게, done 칸은 ✓로 표시한다.
 */
export default function BarMap({ bar, steps, current, done }: { bar: BarLayout; steps: GuideStep[]; current?: string; done?: Set<string> }) {
  const used = new Set(steps.map((s) => s.categoryId).filter(Boolean) as string[])
  const box = useRef<HTMLDivElement>(null)
  // 좁은 화면에서도 지금 담을 칸이 보이도록 가로 스크롤을 맞춘다
  useEffect(() => {
    box.current?.querySelector('[data-current]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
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
        className={`flex h-full min-h-11 lg:min-h-16 flex-col items-center justify-center ${bottle ? 'rounded-full' : 'rounded-xl'} border px-0.5 py-1 text-center transition ${
          isCur
            ? 'relative z-10 scale-105 border-chili bg-chili text-white shadow-lg'
            : isDone
              ? 'border-ok/50 bg-ok/10 text-ok'
              : isUsed
                ? 'border-chili/40 bg-chili-soft text-ink'
                : 'border-line bg-surface-2 text-muted'
        } ${dim ? 'opacity-45' : ''}`}
      >
        <span className="text-[11px] leading-tight font-bold break-all lg:text-sm">{slot.sauceName}</span>
        {isUsed && current === undefined && <span className="mt-0.5 text-[10px] font-semibold text-chili lg:text-xs">{amountOf(slot)}</span>}
        {isDone && <span className="text-[10px]">✓</span>}
      </div>
    )
  }

  const normal = bar.dishSlots.filter((s) => s.size !== 'large')
  const left = bar.dishSlots.find((s) => s.size === 'large' && s.col <= 0)
  const right = bar.dishSlots.find((s) => s.size === 'large' && s.col > 0)
  const row = (r: number) => normal.filter((s) => (s.row ?? 0) === r).sort((a, b) => a.col - b.col)
  const cols = Math.max(bar.maxDishCols, row(0).length, row(1).length, 1)
  const template = [left && 'minmax(2.75rem,1.3fr)', `repeat(${cols}, minmax(2.5rem,1fr))`, right && 'minmax(2.75rem,1.3fr)'].filter(Boolean).join(' ')
  const off = left ? 2 : 1
  const bottles = [...bar.bottleSlots].sort((a, b) => a.col - b.col)

  return (
    <div ref={box} className="no-scrollbar overflow-x-auto rounded-2xl border border-line bg-surface p-2">
      <div className="min-w-max sm:min-w-0">
        {bottles.length > 0 && (
          <>
            <div className="grid gap-1 pb-1.5" style={{ gridTemplateColumns: `repeat(${Math.max(bottles.length, cols)}, minmax(2.75rem,1fr))` }}>
              {bottles.map((s) => (
                <div key={`b-${s.col}-${s.sauceId}`}>{cell(s, true)}</div>
              ))}
            </div>
            <div className="mb-1.5 border-t border-line" />
          </>
        )}
        <div className="grid gap-1" style={{ gridTemplateColumns: template, gridTemplateRows: 'repeat(2, auto)' }}>
          {left && <div style={{ gridRow: '1 / span 2', gridColumn: 1 }}>{cell(left)}</div>}
          {[0, 1].map((r) =>
            row(r).map((s, i) => (
              <div key={`d${r}-${s.col}-${s.sauceId}`} style={{ gridRow: r + 1, gridColumn: i + off }}>
                {cell(s)}
              </div>
            )),
          )}
          {right && <div style={{ gridRow: '1 / span 2', gridColumn: off + cols }}>{cell(right)}</div>}
        </div>
      </div>
    </div>
  )
}
