import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BrandBadge } from '../components/Bits'
import { tipPreview } from '../components/TipBody'
import { useTips } from '../lib/tips'
import { TIP_CATEGORIES, type TipCategory, type TipPost } from '../types'

const FILTERS = Object.keys(TIP_CATEGORIES).filter((c) => c !== 'notice') as TipCategory[]

export const tipDate = (t: number) => {
  const d = new Date(t)
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
}

export default function TipBoard() {
  const tips = useTips()
  const [params, setParams] = useSearchParams()
  const cat = (params.get('cat') ?? '') as TipCategory | ''
  const q = params.get('q') ?? ''
  // 한글 IME 조합이 깨지지 않도록 입력창은 로컬 state로 즉시 반영 (Home과 같은 방식)
  const [text, setText] = useState(q)
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (document.activeElement !== inputRef.current) setText(q)
  }, [q])

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const pinned = tips.filter((t) => t.pinned)
  const posts = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return tips
      .filter((t) => !t.pinned)
      .filter((t) => !cat || t.category === cat)
      .filter((t) => !needle || `${t.title}\n${t.body}`.toLowerCase().includes(needle))
  }, [tips, cat, q])
  const count = (c: TipCategory) => tips.filter((t) => !t.pinned && t.category === c).length

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">꿀팁 게시판</h1>
          <p className="text-sm text-muted">탕 조합, 응용 메뉴, 할인 정보까지 모아 봐요</p>
        </div>
        <Link to="/tips/new" className="shrink-0 rounded-full bg-chili px-4 py-2.5 text-sm font-bold text-white shadow-sm">
          ✏️ 글쓰기
        </Link>
      </div>

      {pinned.length > 0 && (
        <section className="mt-4 grid gap-2 sm:grid-cols-2" aria-label="공지">
          {pinned.map((t) => (
            <Link
              key={t.id}
              to={`/tips/${t.id}`}
              className="flex items-center gap-3 rounded-2xl border border-chili/25 bg-chili-soft px-4 py-3 transition hover:border-chili/60"
            >
              <span className="text-lg" aria-hidden>📌</span>
              <span className="min-w-0 flex-1">
                <span className="text-xs font-bold text-chili">공지</span>
                <span className="block truncate font-bold">{t.title}</span>
              </span>
              {t.brand && <BrandBadge brand={t.brand} small />}
            </Link>
          ))}
        </section>
      )}

      <div className="sticky top-14 z-20 -mx-4 mt-4 bg-bg/95 px-4 pt-2 pb-3 backdrop-blur">
        <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-2xl bg-surface-2 p-1" role="tablist">
          {(['', ...FILTERS] as const).map((c) => (
            <button
              key={c || 'all'}
              role="tab"
              aria-selected={cat === c}
              onClick={() => set('cat', c)}
              className={`flex-1 shrink-0 rounded-xl px-3 py-2 text-sm font-bold whitespace-nowrap transition ${cat === c ? 'bg-surface text-chili shadow-sm' : 'text-muted'}`}
            >
              {c ? TIP_CATEGORIES[c].label : '전체'}{' '}
              <span className="font-medium opacity-60">{c ? count(c) : tips.length - pinned.length}</span>
            </button>
          ))}
        </div>
        <input
          type="search"
          ref={inputRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            set('q', e.target.value)
          }}
          placeholder="제목, 내용 검색"
          className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-2.5 text-[15px] outline-none placeholder:text-muted focus:border-chili md:w-72"
        />
      </div>

      {posts.length ? (
        <ul className="mt-1 grid gap-2 md:grid-cols-2">
          {posts.map((t) => (
            <li key={t.id}>
              <TipRow t={t} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-16 text-center">
          <p className="text-4xl">🫙</p>
          <p className="mt-3 font-bold">{q ? '검색 결과가 없어요' : '아직 글이 없어요'}</p>
          <Link to="/tips/new" className="mt-4 inline-block text-sm font-bold text-chili">
            첫 꿀팁 남기기 →
          </Link>
        </div>
      )}
    </div>
  )
}

function TipRow({ t }: { t: TipPost }) {
  const c = TIP_CATEGORIES[t.category]
  return (
    <Link to={`/tips/${t.id}`} className="block h-full rounded-2xl border border-line bg-surface p-4 transition hover:border-chili/40">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="font-bold text-broth">
          {c.emoji} {c.label}
        </span>
        {t.brand && <BrandBadge brand={t.brand} small />}
        {!t.official && <span className="rounded-full bg-surface-2 px-2 py-0.5 font-bold text-muted">내 글</span>}
      </div>
      <h2 className="mt-1.5 font-bold leading-snug">{t.title}</h2>
      <p className="mt-1 line-clamp-2 text-sm text-muted">{tipPreview(t.body)}</p>
      <p className="mt-2 text-xs text-muted/80">{tipDate(t.createdAt)}</p>
    </Link>
  )
}
