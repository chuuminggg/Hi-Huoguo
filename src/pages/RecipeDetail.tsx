import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import BranchGuide from '../components/BranchGuide'
import Checklist from '../components/Checklist'
import FavButton from '../components/FavButton'
import { BrandBadge, SpiceBadge, Tag, Thumb } from '../components/Bits'
import Reviews from '../components/Reviews'
import { useToast } from '../components/Toast'
import { DETAILS } from '../data/details'
import { GROUP_MAP, GROUP_OF } from '../data/groups'
import { RECIPE_MAP } from '../data/recipes'
import { fetchComments, type CommentsState } from '../lib/comments'
import { shareLink } from '../lib/share'
import type { Recipe, RecipeDetail as Detail, Taste } from '../types'
import GroupDetail from './GroupDetail'
import NotFound from './NotFound'

export default function RecipeDetail() {
  const { id = '' } = useParams()
  const r = RECIPE_MAP.get(id)
  if (r) return <RecipePage key={r.id} r={r} />
  const g = GROUP_MAP.get(id)
  if (g) return <GroupDetail key={g.id} g={g} />
  return <NotFound />
}

type TabId = 'recipe' | 'review'

function RecipePage({ r }: { r: Recipe }) {
  const nav = useNavigate()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const tab: TabId = params.get('tab') === 'review' ? 'review' : 'recipe'
  const detail = DETAILS[r.id]
  const group = GROUP_OF.get(r.id)
  const [comments, setComments] = useState<CommentsState>({ status: 'loading' })

  useEffect(() => {
    let alive = true
    fetchComments(r.id).then((s) => {
      if (alive) setComments(s)
    })
    return () => {
      alive = false
    }
  }, [r.id])

  const setTab = (t: TabId) => {
    const next = new URLSearchParams(params)
    if (t === 'review') next.set('tab', 'review')
    else next.delete('tab')
    setParams(next, { replace: true })
  }
  const reviewCount = comments.status === 'ready' ? comments.comments.length : null
  const tabs: [TabId, string][] = [
    ['recipe', '레시피'],
    ['review', reviewCount != null ? `리뷰 ${reviewCount}` : '리뷰'],
  ]

  const onShare = async () => {
    const res = await shareLink(location.href, `${r.name} 레시피 · Hi! 훠궈`)
    if (res === 'copied') toast('링크를 복사했어요')
    else if (res === 'failed') toast('링크를 복사하지 못했어요')
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <BackLink />
        {group && (
          <Link to={`/sauce/${group.id}`} className="text-sm font-bold text-chili hover:underline">
            {group.emoji} {group.name} 모아보기 →
          </Link>
        )}
      </div>
      <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <section className="rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-20">
          <div className="flex items-start gap-4">
            <Thumb brand={r.brand} emoji={r.emoji} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap gap-1.5">
                <BrandBadge brand={r.brand} />
                <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-bold text-muted">{r.kind === 'official' ? '대표 소스' : '셀럽 레시피'}</span>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold">{r.name}</h1>
              <p className="text-sm text-muted">
                {r.by} · {r.flavor}
              </p>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-xl bg-surface-2 p-3">
              <dt className="text-xs text-muted">맵기</dt>
              <dd className="mt-0.5 text-base">
                <SpiceBadge level={r.spice} />
              </dd>
            </div>
            <div className="rounded-xl bg-surface-2 p-3">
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
              <h2 className="text-xs font-bold text-muted">
                어울리는 탕 <span className="font-medium">· {r.brand === 'yongga' ? '용가 공식' : 'Hi! 훠궈 추천'}</span>
              </h2>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {r.soups.map((s) => (
                  <Link
                    key={s}
                    to={`/?cat=${r.brand}&soup=${encodeURIComponent(s)}`}
                    className="rounded-lg border border-broth/40 bg-broth-soft px-3 py-1 text-sm font-semibold text-broth hover:border-broth"
                  >
                    {s}
                  </Link>
                ))}
              </div>
              {r.soupNote && <p className="mt-1.5 text-sm leading-relaxed text-muted">{r.soupNote}</p>}
            </div>
          )}

          {r.taste && <TasteInfo t={r.taste} />}

          {r.tip && <p className="mt-4 border-l-2 border-broth pl-3 text-sm leading-relaxed text-ink/85">{r.tip}</p>}

          <div className="mt-5 grid grid-cols-[1fr_auto_auto] gap-2">
            <button
              type="button"
              onClick={() => nav(`/my/new?from=${r.id}`)}
              className="rounded-xl bg-chili px-4 py-3 text-sm font-bold text-white transition hover:bg-chili/90 active:scale-[0.98]"
            >
              이 소스로 내 소스 만들기
            </button>
            <FavButton id={r.id} name={r.name} variant="full" />
            <button type="button" onClick={onShare} className="rounded-xl border border-line px-4 py-3 text-sm font-bold transition-colors hover:border-ink/40 active:scale-[0.98]">
              공유
            </button>
          </div>

          <p className="mt-4 text-xs text-muted">
            {r.source && (
              <>
                출처:{' '}
                {r.source.url ? (
                  <a href={r.source.url} target="_blank" rel="noreferrer" className="underline">
                    {r.source.label}
                  </a>
                ) : (
                  r.source.label
                )}
                .{' '}
              </>
            )}
            매장·시기에 따라 재료가 다를 수 있어요.
          </p>
        </section>

        <div className="grid gap-4">
          <div className="flex gap-6 border-b border-line" role="tablist">
            {tabs.map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={`-mb-px border-b-2 py-3 text-[15px] font-bold transition-colors ${tab === k ? 'border-chili text-ink' : 'border-transparent text-muted hover:text-ink'}`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'recipe' ? (
            <>
              {r.brand === 'yongga' && <BranchGuide recipeId={r.id} items={r.items} />}
              <Checklist items={r.items} />
              {detail && <DetailSections d={detail} />}
            </>
          ) : (
            <Reviews
              sauceId={r.id}
              review={detail?.review}
              state={comments}
              onChange={(next) => setComments({ status: 'ready', comments: next })}
            />
          )}
        </div>
      </div>
    </div>
  )
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function DetailSections({ d }: { d: Detail }) {
  return (
    <>
      {d.intro && (
        <section className="space-y-2 rounded-2xl bg-surface-2 p-4 text-sm leading-relaxed sm:p-5">
          {d.intro.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </section>
      )}
      {d.steps && (
        <Card title="만드는 순서">
          <ol className="grid gap-2.5">
            {d.steps.map((s, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-chili text-xs font-bold text-white">{i + 1}</span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
        </Card>
      )}
      {d.notes && (
        <Card title="재료 하나씩 뜯어보기">
          <dl className="divide-y divide-line">
            {d.notes.map((n) => (
              <div key={n.label} className="py-2.5 first:pt-0 last:pb-0">
                <dt className="text-sm font-bold">{n.label}</dt>
                <dd className="mt-0.5 text-sm leading-relaxed text-muted">{n.text}</dd>
              </div>
            ))}
          </dl>
        </Card>
      )}
      {d.fitFor && (
        <Card title="이런 분께 잘 맞아요">
          <ul className="grid gap-1.5">
            {d.fitFor.map((f) => (
              <li key={f} className="flex gap-2 text-sm">
                <span className="text-ok">✓</span>
                {f}
              </li>
            ))}
          </ul>
        </Card>
      )}
      {d.video && (
        <Card title="이 소스가 나온 영상">
          {d.video.url ? (
            <a
              href={d.video.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-line p-3 transition hover:border-chili/50"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-chili text-lg text-white">▶</span>
              <span className="min-w-0 text-sm font-semibold">{d.video.label}</span>
            </a>
          ) : (
            <p className="text-sm font-semibold">{d.video.label}</p>
          )}
          <p className="mt-2 text-xs text-muted">영상 속 비율은 방송 당시 기준이라 이 페이지와 조금 다를 수 있어요.</p>
        </Card>
      )}
    </>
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
