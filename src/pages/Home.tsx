import { useDeferredValue, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SearchInput from '../components/SearchInput'
import SauceCard from '../components/SauceCard'
import { Tag } from '../components/Bits'
import { PRESET_TAGS } from '../data/ingredients'
import { GROUP_MAP, GROUPS } from '../data/groups'
import { RECIPE_MAP, RECIPES } from '../data/recipes'
import { favoriteCards, groupCard, groupMembers, matches, myCard, recipeCard } from '../lib/cards'
import { useFavorites } from '../lib/favorites'
import { useMySauces } from '../lib/storage'
import { SOUPS_BY_BRAND, type Brand, type MySauce, type Soup } from '../types'

const CATS = [
  { id: 'all', label: '전체' },
  { id: 'haidilao', label: '하이디라오' },
  { id: 'yongga', label: '용가훠궈' },
  { id: 'my', label: '내 소스' },
] as const

/** 매장 탭 안에서 고르는 소스 구분 */
const KINDS = [
  { id: 'official', label: '⭐ 대표소스' },
  { id: 'celeb', label: '셀럽 소스' },
] as const
type KindId = (typeof KINDS)[number]['id']

const soupCount = (brand: Brand, id: Soup, mine: MySauce[]) =>
  RECIPES.filter((r) => r.brand === brand && r.soups?.includes(id)).length +
  mine.filter((s) => s.brand === brand && s.soup === id).length

/** 매장별 탕 칩. 하이디라오는 추천 소스가 아직 없어도 모든 탕을 노출하고, '만능'은 레시피가 있을 때만 */
function soupFilters(brand: Brand, mine: MySauce[]) {
  return (['모든 탕', ...SOUPS_BY_BRAND[brand]] as Soup[])
    .map((id) => ({ id, label: id === '모든 탕' ? '만능 (모든 탕)' : id, count: soupCount(brand, id, mine) }))
    .filter((s) => s.id !== '모든 탕' || s.count > 0)
}

export default function Home() {
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat') ?? 'all'
  const q = params.get('q') ?? ''
  const tag = params.get('tag') ?? ''
  const mine = useMySauces()
  const favIds = useFavorites()
  const soupBrand: Brand | null = cat === 'haidilao' || cat === 'yongga' ? cat : null
  const soupChips = useMemo(() => (soupBrand ? soupFilters(soupBrand, mine) : []), [soupBrand, mine])
  const rawSoup = (params.get('soup') ?? '') as Soup | ''
  const soup = soupChips.some((c) => c.id === rawSoup) ? rawSoup : ''
  const rawKind = params.get('kind') ?? ''
  const kind: KindId | '' = cat !== 'my' && KINDS.some((k) => k.id === rawKind) ? (rawKind as KindId) : ''
  const kindCount = (k: KindId) => RECIPES.filter((r) => r.kind === k && (cat === 'all' || r.brand === cat)).length
  // 목록은 입력 중인 글자로 바로 거르고, URL(q)은 SearchInput이 조합이 끝난 뒤에만 갱신한다
  const [live, setLive] = useState(q)
  const term = useDeferredValue(live)

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const counts = useMemo(
    () => ({
      all: RECIPES.length + mine.length,
      haidilao: RECIPES.filter((r) => r.brand === 'haidilao').length + mine.filter((s) => s.brand === 'haidilao').length,
      yongga: RECIPES.filter((r) => r.brand === 'yongga').length + mine.filter((s) => s.brand === 'yongga').length,
      my: mine.length + favIds.length,
    }),
    [mine, favIds],
  )

  const cards = useMemo(() => {
    const my = mine
      .filter((s) => cat === 'all' || cat === 'my' || s.brand === cat)
      .filter((s) => !soup || s.soup === soup)
      .filter((s) => !tag || s.tags.includes(tag))
      .filter((s) => matches(term, s.name, '', s.tags, s.items))
      .map(myCard)
    if (cat === 'my') {
      const favs = favoriteCards(favIds).filter((c) => {
        const r = RECIPE_MAP.get(c.favId!)
        const g = GROUP_MAP.get(c.favId!)
        const ms = r ? [r] : g ? groupMembers(g) : []
        return (!tag || c.tags.includes(tag) || ms.some((x) => x.tags.includes(tag))) && (matches(term, c.name, c.by, c.tags, []) || ms.some((x) => matches(term, x.name, x.by, x.tags, x.items)))
      })
      return [...my, ...favs]
    }
    const famous = RECIPES.filter((r) => cat === 'all' || r.brand === cat)
      .filter((r) => !kind || r.kind === kind)
      .filter((r) => !tag || r.tags.includes(tag))
      .filter((r) => !soup || r.soups?.includes(soup))
      .filter((r) => matches(term, r.name, r.by, r.tags, r.items))
      .map(recipeCard)
    // 묶음 카드: 셀럽 소스를 보는 중이고 탕 필터가 없을 때, 멤버 중 하나라도 조건에 맞으면 맨 앞에 보여준다
    const groups =
      kind === 'official' || soup
        ? []
        : GROUPS.filter((g) => cat === 'all' || g.brand === cat)
            .filter((g) => {
              const ms = groupMembers(g)
              return (
                (!tag || ms.some((r) => r.tags.includes(tag))) &&
                (matches(term, g.name, g.by, g.tags, []) || ms.some((r) => matches(term, r.name, r.by, r.tags, r.items)))
              )
            })
            .map(groupCard)
    return kind ? [...groups, ...famous] : [...my, ...groups, ...famous]
  }, [mine, favIds, cat, term, tag, soup, kind])

  return (
    <div>
      <section className="relative overflow-hidden rounded-[2rem] bg-chili px-5 py-7 text-white sm:px-8 sm:py-10">
        <div aria-hidden className="absolute -right-10 -bottom-16 h-56 w-56 rounded-full bg-white/10 sm:h-72 sm:w-72" />
        <div aria-hidden className="absolute right-16 -top-10 h-24 w-24 rounded-full bg-white/10" />
        <p className="text-sm font-semibold text-white/80">하이디라오 · 용가훠궈 소스바 완전정복</p>
        <h1 className="mt-1 text-2xl leading-tight font-extrabold sm:text-4xl">
          오늘 찍어 먹을 소스,
          <br />
          체크하면서 만들어요
        </h1>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/my/new" className="rounded-full bg-white px-4 py-2.5 text-sm font-bold text-chili shadow-sm">
            🥣 나만의 소스 만들기
          </Link>
          <span className="rounded-full bg-white/15 px-4 py-2.5 text-sm font-semibold">유명 소스 {RECIPES.length}종</span>
        </div>
      </section>

      <div className="sticky top-14 z-20 -mx-4 mt-5 bg-bg/95 px-4 pt-2 pb-3 backdrop-blur [@media(max-height:500px)]:static">
        <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-2xl bg-surface-2 p-1" role="tablist">
          {CATS.map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={cat === c.id}
              onClick={() => set('cat', c.id === 'all' ? '' : c.id)}
              className={`flex-1 shrink-0 rounded-xl px-3 py-2 text-sm font-bold whitespace-nowrap transition ${cat === c.id ? 'bg-surface text-chili shadow-sm' : 'text-muted'}`}
            >
              {c.label} <span className="font-medium opacity-60">{counts[c.id]}</span>
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-col gap-2 md:flex-row md:items-center">
          <SearchInput
            value={q}
            onLive={setLive}
            onCommit={(v) => set('q', v)}
            placeholder="소스 이름, 재료, 해시태그 검색"
            className="w-full rounded-2xl border border-line bg-surface px-4 py-2.5 text-[15px] outline-none placeholder:text-muted focus:border-chili md:w-72"
          />
          <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:px-0">
            {PRESET_TAGS.map((t) => (
              <Tag key={t} active={tag === t} onClick={() => set('tag', tag === t ? '' : t)}>
                {t}
              </Tag>
            ))}
          </div>
        </div>
        {cat !== 'my' && (
          <div className="mt-2 flex items-center gap-2">
            <span className="shrink-0 text-xs font-bold text-muted">🏷 구분</span>
            <div className="no-scrollbar -mr-4 flex gap-1.5 overflow-x-auto pr-4 md:mr-0 md:pr-0">
              {KINDS.map((k) => {
                const on = kind === k.id
                return (
                  <button
                    key={k.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set('kind', on ? '' : k.id)}
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${on ? 'border-chili bg-chili text-white' : 'border-line bg-surface text-ink hover:border-chili/60'}`}
                  >
                    {k.label} <span className="font-medium opacity-60">{kindCount(k.id)}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
        {soupChips.length > 0 && (
          <div className="mt-2 flex items-center gap-2">
            <span className="shrink-0 text-xs font-bold text-muted">🍲 탕별</span>
            <div className="no-scrollbar -mr-4 flex gap-1.5 overflow-x-auto pr-4 md:mr-0 md:pr-0">
              {soupChips.map((s) => {
                const on = soup === s.id
                return (
                  <button
                    key={s.id || 'any'}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set('soup', on ? '' : s.id)}
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${on ? 'border-broth bg-broth text-white' : 'border-line bg-surface text-ink hover:border-broth/60'}`}
                  >
                    {s.label} <span className="font-medium opacity-60">{s.count}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {soup && cat === 'yongga' && (
        <p className="mb-3 text-sm text-muted">
          용가 공식 사이트에서 <b className="text-ink">{soup === '모든 탕' ? '어느 탕에나 무난하다' : `${soup}과 잘 어울린다`}</b>고 추천한 소스예요.
        </p>
      )}
      {soup && cat === 'haidilao' && (
        <p className="mb-3 text-sm text-muted">
          맛 성격을 보고 Hi! 훠궈가 <b className="text-ink">{soup}</b>에 추천하는 소스예요.
        </p>
      )}

      {cards.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cards.map((c) => (
            <SauceCard key={c.key} c={c} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-line px-6 py-14 text-center">
          <p className="text-4xl">🥢</p>
          <p className="mt-3 font-bold">
            {cat === 'my' && !term && !tag ? '아직 저장한 소스가 없어요' : soup && !term && !tag ? `${soup} 추천 레시피는 준비 중이에요` : '조건에 맞는 소스가 없어요'}
          </p>
          <p className="mt-1 text-sm text-muted">
            {cat === 'my' && !term && !tag
              ? '소스 카드의 ☆를 눌러 즐겨찾기하거나, 소스바 재료를 체크해 나만의 소스를 만들어보세요.'
              : soup && !term && !tag
                ? '나만의 소스 만들기에서 탕을 골라 직접 레시피를 저장해보세요.'
                : '검색어나 해시태그를 바꿔보세요.'}
          </p>
          <Link to="/my/new" className="mt-5 inline-block rounded-full bg-chili px-5 py-2.5 text-sm font-bold text-white">
            나만의 소스 만들기
          </Link>
        </div>
      )}
    </div>
  )
}
