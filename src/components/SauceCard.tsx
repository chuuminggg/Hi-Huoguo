import { Link } from 'react-router-dom'
import type { Brand } from '../types'
import { BrandBadge, SpiceBadge, Tag, Thumb } from './Bits'

export interface CardModel {
  key: string
  to: string
  brand: Brand
  name: string
  by: string
  emoji: string
  spice: number
  tags: string[]
  count: number
  badge?: string
}

export default function SauceCard({ c }: { c: CardModel }) {
  return (
    <Link
      to={c.to}
      className="group flex gap-3 rounded-3xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:border-chili/40 hover:shadow-lg hover:shadow-chili/5"
    >
      <Thumb brand={c.brand} emoji={c.emoji} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <BrandBadge brand={c.brand} small />
          {c.badge && <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-bg">{c.badge}</span>}
        </div>
        <h3 className="mt-1 truncate text-base font-bold group-hover:text-chili">{c.name}</h3>
        <p className="truncate text-xs text-muted">
          {c.by} · 재료 {c.count}가지
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1">
          <SpiceBadge level={c.spice} />
          {c.tags.slice(0, 3).map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      </div>
    </Link>
  )
}
