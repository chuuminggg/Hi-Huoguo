import { useState } from 'react'
import { INGREDIENT_MAP } from '../data/ingredients'
import { formatItem } from '../lib/format'
import type { RecipeItem } from '../types'

/** 소스바에서 담으면서 하나씩 체크하는 리스트 */
export default function Checklist({ items }: { items: RecipeItem[] }) {
  const [done, setDone] = useState<Set<string>>(new Set())
  const count = done.size
  const pct = items.length ? Math.round((count / items.length) * 100) : 0
  const complete = count === items.length && items.length > 0

  const toggle = (id: string) =>
    setDone((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <section className="rounded-3xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">담으면서 체크하기</h2>
          <p className="text-sm text-muted">소스바에서 담은 재료를 하나씩 눌러주세요</p>
        </div>
        <div className="text-right">
          <div className={`text-2xl font-extrabold tabular-nums ${complete ? 'text-ok' : 'text-chili'}`}>
            {count}/{items.length}
          </div>
          {count > 0 && (
            <button type="button" onClick={() => setDone(new Set())} className="text-xs font-medium text-muted underline">
              처음부터
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full rounded-full transition-all duration-300 ${complete ? 'bg-ok' : 'bg-chili'}`} style={{ width: `${pct}%` }} />
      </div>

      <ul className="mt-4 divide-y divide-line">
        {items.map((it) => {
          const on = done.has(it.id)
          const ing = INGREDIENT_MAP.get(it.id)
          return (
            <li key={it.id}>
              <label className="flex cursor-pointer items-center gap-3 py-3">
                <input type="checkbox" checked={on} onChange={() => toggle(it.id)} className="peer sr-only" />
                <span
                  aria-hidden
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 text-sm font-black transition peer-focus-visible:ring-2 peer-focus-visible:ring-chili ${on ? 'border-ok bg-ok text-white' : 'border-line bg-bg text-transparent'}`}
                >
                  ✓
                </span>
                <span className={`flex-1 font-medium transition ${on ? 'text-muted line-through' : ''}`}>{ing?.name ?? it.id}</span>
                <span className={`shrink-0 text-right text-sm font-bold tabular-nums ${on ? 'text-muted' : 'text-chili'}`}>
                  {formatItem(it)}
                  {it.amount != null && it.note && <span className="block text-[11px] font-medium text-muted">{it.note}</span>}
                </span>
              </label>
            </li>
          )
        })}
      </ul>

      {complete && (
        <p className="mt-2 rounded-2xl bg-ok/10 px-4 py-3 text-center text-sm font-bold text-ok">완성! 30초 이상 잘 섞어서 맛있게 드세요 🍲</p>
      )}
    </section>
  )
}
