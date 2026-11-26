import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { RECIPE_MAP } from '../data/recipes'
import { mySauceEmoji } from '../lib/cards'
import { autoSpice } from '../lib/spice'
import type { Brand, BrothSoup, RecipeItem, SpiceLevel } from '../types'
import { BrandBadge, SpiceBadge, Tag, Thumb } from './Bits'

interface Props {
  brand: Brand
  name: string
  tags: string[]
  items: RecipeItem[]
  spice: SpiceLevel
  spiceAuto: boolean
  memo: string
  basedOn?: string
  soup?: BrothSoup
  label: string
  children?: ReactNode
}

export default function MySauceHead(s: Props) {
  const based = s.basedOn ? RECIPE_MAP.get(s.basedOn) : undefined
  const spice = s.spiceAuto ? autoSpice(s.items) : s.spice
  return (
    <section className="rounded-3xl border border-line bg-surface p-5 lg:sticky lg:top-20">
      <div className="flex items-start gap-4">
        <Thumb brand={s.brand} emoji={mySauceEmoji(s.items)} size="lg" />
        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5">
            <BrandBadge brand={s.brand} />
            <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-bg">{s.label}</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold break-all">{s.name}</h1>
          {based && (
            <p className="text-sm text-muted">
              <Link to={`/sauce/${based.id}`} className="underline">
                {based.name}
              </Link>{' '}
              변형
            </p>
          )}
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-2xl bg-surface-2 p-3">
          <dt className="text-xs text-muted">맵기{s.spiceAuto ? ' (자동)' : ''}</dt>
          <dd className="mt-0.5 text-base">
            <SpiceBadge level={spice} />
          </dd>
        </div>
        <div className="rounded-2xl bg-surface-2 p-3">
          <dt className="text-xs text-muted">재료</dt>
          <dd className="mt-0.5 font-bold">{s.items.length}가지</dd>
        </div>
      </dl>

      {s.soup && (
        <Link
          to={`/?cat=${s.brand}&soup=${encodeURIComponent(s.soup)}`}
          className="mt-4 inline-block rounded-full border border-broth/40 bg-broth-soft px-3 py-1 text-sm font-semibold text-broth hover:border-broth"
        >
          🍲 {s.soup}용 레시피
        </Link>
      )}

      {s.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {s.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      )}

      {s.memo && <p className="mt-4 rounded-2xl bg-broth-soft px-4 py-3 text-sm leading-relaxed">💡 {s.memo}</p>}

      {s.children}
    </section>
  )
}
