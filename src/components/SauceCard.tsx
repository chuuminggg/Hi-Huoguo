import { Link } from 'react-router-dom'
import type { Brand } from '../types'
import { BrandBadge, SpiceBadge, Tag, Thumb } from './Bits'
import FavButton from './FavButton'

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
  /** 카드 아래 한 줄 요약 */
  summary?: string
  /** '재료 N가지' 대신 보여줄 문구 */
  countLabel?: string
  /** 즐겨찾기할 수 있는 도감 소스면 그 id (내 소스 카드는 없음) */
  favId?: string
}

export default function SauceCard({ c }: { c: CardModel }) {
  // min-w-0: 한 줄 요약(말줄임)이 카드 최소 폭을 늘려 화면 밖으로 밀어내지 않게 한다.
  // 별 버튼은 링크 안에 넣을 수 없어서(a 안의 button) 형제로 겹쳐 놓는다
  return (
    <div className="relative h-full min-w-0">
      <Link
        to={c.to}
        className={`group flex h-full gap-3.5 rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:border-ink/25 ${c.favId ? 'pr-11' : ''}`}
      >
        <Thumb brand={c.brand} emoji={c.emoji} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <BrandBadge brand={c.brand} small />
            {c.badge && <span className="rounded border border-line px-1.5 text-[11px] leading-[18px] font-bold text-muted">{c.badge}</span>}
          </div>
          <h3 className="mt-1 truncate text-base font-bold decoration-chili/60 decoration-2 underline-offset-4 group-hover:underline">{c.name}</h3>
          <p className="truncate text-xs text-muted">
            {c.by} · {c.countLabel ?? `재료 ${c.count}가지`}
          </p>
          {c.summary && <p className="mt-1.5 truncate text-[13px] text-ink/80">{c.summary}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <SpiceBadge level={c.spice} />
            {c.tags.slice(0, 3).map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        </div>
      </Link>
      {c.favId && (
        <div className="absolute top-2 right-2">
          <FavButton id={c.favId} name={c.name} />
        </div>
      )}
    </div>
  )
}
