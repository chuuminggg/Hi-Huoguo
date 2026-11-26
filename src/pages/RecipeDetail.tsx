import { Link, useNavigate, useParams } from 'react-router-dom'
import Checklist from '../components/Checklist'
import { BrandBadge, SpiceBadge, Tag, Thumb } from '../components/Bits'
import { useToast } from '../components/Toast'
import { RECIPE_MAP } from '../data/recipes'
import { shareLink } from '../lib/share'
import type { Taste } from '../types'
import NotFound from './NotFound'

export default function RecipeDetail() {
  const { id = '' } = useParams()
  const r = RECIPE_MAP.get(id)
  const nav = useNavigate()
  const toast = useToast()
  if (!r) return <NotFound />

  const onShare = async () => {
    const res = await shareLink(location.href, `${r.name} 레시피 · Hi! 훠궈`)
    if (res === 'copied') toast('링크를 복사했어요')
    else if (res === 'failed') toast('링크를 복사하지 못했어요')
  }

  return (
    <div>
      <BackLink />
      <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <section className="rounded-3xl border border-line bg-surface p-5 lg:sticky lg:top-20">
          <div className="flex items-start gap-4">
            <Thumb brand={r.brand} emoji={r.emoji} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap gap-1.5">
                <BrandBadge brand={r.brand} />
                <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-bold text-muted">{r.kind === 'official' ? '공식 레시피' : '셀럽 레시피'}</span>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold">{r.name}</h1>
              <p className="text-sm text-muted">
                {r.by} · {r.flavor}
              </p>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-2xl bg-surface-2 p-3">
              <dt className="text-xs text-muted">맵기</dt>
              <dd className="mt-0.5 text-base">
                <SpiceBadge level={r.spice} />
              </dd>
            </div>
            <div className="rounded-2xl bg-surface-2 p-3">
              <dt className="text-xs text-muted">재료</dt>
              <dd className="mt-0.5 font-bold">{r.items.length}가지</dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {r.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>

          {r.soups && (
            <div className="mt-4">
              <h2 className="text-xs font-bold text-muted">어울리는 탕</h2>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {r.soups.map((s) => (
                  <Link
                    key={s}
                    to={`/?cat=${r.brand}&soup=${encodeURIComponent(s)}`}
                    className="rounded-full border border-broth/40 bg-broth-soft px-3 py-1 text-sm font-semibold text-broth hover:border-broth"
                  >
                    🍲 {s}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {r.taste && <TasteInfo t={r.taste} />}

          {r.tip && <p className="mt-4 rounded-2xl bg-broth-soft px-4 py-3 text-sm leading-relaxed">💡 {r.tip}</p>}

          <div className="mt-5 grid grid-cols-[1fr_auto] gap-2">
            <button
              type="button"
              onClick={() => nav(`/my/new?from=${r.id}`)}
              className="rounded-2xl bg-chili px-4 py-3 text-sm font-bold text-white transition active:scale-[0.98]"
            >
              이 소스로 내 소스 만들기
            </button>
            <button type="button" onClick={onShare} className="rounded-2xl border border-line px-4 py-3 text-sm font-bold">
              공유
            </button>
          </div>

          <p className="mt-4 text-xs text-muted">
            출처:{' '}
            {r.source.url ? (
              <a href={r.source.url} target="_blank" rel="noreferrer" className="underline">
                {r.source.label}
              </a>
            ) : (
              r.source.label
            )}
            . 매장·시기에 따라 재료가 다를 수 있어요.
          </p>
        </section>

        <Checklist key={r.id} items={r.items} />
      </div>
    </div>
  )
}

function TasteInfo({ t }: { t: Taste }) {
  const rows: [string, string | undefined][] = [
    ['얼얼함', t.numbing],
    ['단짠·감칠', t.sweetSalty],
    ['풍미', t.aroma],
    ['식감', t.texture],
    ['고수', t.cilantro === undefined ? undefined : t.cilantro ? '넣음' : '안 넣음'],
  ]
  return (
    <div className="mt-4">
      <h2 className="text-xs font-bold text-muted">맛 정보</h2>
      <dl className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
        {rows
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="flex gap-1.5">
              <dt className="shrink-0 text-muted">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
      </dl>
    </div>
  )
}

export function BackLink() {
  const nav = useNavigate()
  return (
    <button
      type="button"
      onClick={() => (history.length > 1 ? nav(-1) : nav('/'))}
      className="text-sm font-semibold text-muted hover:text-ink"
    >
      ← 뒤로
    </button>
  )
}

export function HomeLink() {
  return (
    <Link to="/" className="text-sm font-semibold text-muted hover:text-ink">
      ← 소스 도감
    </Link>
  )
}
