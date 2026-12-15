import type { Brand } from '../types'
import { BRANDS } from '../data/ingredients'
import { spiceLabel } from '../lib/format'

export function BrandBadge({ brand, small }: { brand: Brand; small?: boolean }) {
  // 알약 배지 대신 브랜드 색 점 + 글자
  const dot = brand === 'haidilao' ? 'bg-chili' : 'bg-broth'
  return (
    <span className={`inline-flex items-center gap-1.5 font-bold text-ink/80 ${small ? 'text-[11px]' : 'text-xs'}`}>
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${dot}`} />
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
  if (!onClick) return <span className="text-xs font-medium text-muted">#{children}</span>
  const cls = active ? 'border-ink bg-ink text-bg' : 'border-line bg-surface text-ink hover:border-ink/40'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors active:scale-[0.97] ${cls}`}
    >
      #{children}
    </button>
  )
}

export function Thumb({ brand, emoji, size = 'md' }: { brand: Brand; emoji: string; size?: 'md' | 'lg' }) {
  // 광택 그라데이션 대신 브랜드 톤의 평평한 칸
  const bg = brand === 'haidilao' ? 'bg-chili-soft' : 'bg-broth-soft'
  const dim = size === 'lg' ? 'h-20 w-20 text-4xl rounded-2xl' : 'h-14 w-14 text-2xl rounded-xl'
  return <div className={`grid shrink-0 place-items-center ${bg} ${dim}`}>{emoji}</div>
}
