import type { Brand } from '../types'
import { BRANDS } from '../data/ingredients'
import { spiceLabel } from '../lib/format'

export function BrandBadge({ brand, small }: { brand: Brand; small?: boolean }) {
  const cls = brand === 'haidilao' ? 'bg-chili-soft text-chili' : 'bg-broth-soft text-broth'
  return (
    <span className={`inline-flex items-center rounded-full font-bold ${cls} ${small ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'}`}>
      {BRANDS[brand].name}
    </span>
  )
}

export function SpiceBadge({ level }: { level: number }) {
  return (
    <span className="inline-flex items-center text-xs font-semibold text-muted" title={`맵기 ${level}/3`}>
      {level === 0 ? <span className="text-ok">순한맛</span> : <span>{spiceLabel(level)}</span>}
    </span>
  )
}

export function Tag({ children, active, onClick }: { children: string; active?: boolean; onClick?: () => void }) {
  if (!onClick) return <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-medium text-muted">#{children}</span>
  const cls = active ? 'border-chili bg-chili text-white' : 'border-line bg-surface text-ink hover:border-chili/50'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition ${cls}`}
    >
      #{children}
    </button>
  )
}

export function Thumb({ brand, emoji, size = 'md' }: { brand: Brand; emoji: string; size?: 'md' | 'lg' }) {
  const bg =
    brand === 'haidilao'
      ? 'bg-[radial-gradient(circle_at_30%_25%,#ff8a5c,#c8211b_70%)]'
      : 'bg-[radial-gradient(circle_at_30%_25%,#ffd27a,#c56a00_70%)]'
  const dim = size === 'lg' ? 'h-20 w-20 text-4xl rounded-3xl' : 'h-14 w-14 text-2xl rounded-2xl'
  return <div className={`grid shrink-0 place-items-center shadow-inner ${bg} ${dim}`}>{emoji}</div>
}
