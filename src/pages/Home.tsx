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
  { id: 'official', label: '대표 소스' },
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
      <section className="border-b border-line pt-6 pb-7 sm:pt-10 sm:pb-9">
        <p className="text-sm font-semibold text-muted">
          하이디라오 {RECIPES.filter((r) => r.brand === 'haidilao').length}종 · 용가훠궈 {RECIPES.filter((r) => r.brand === 'yongga').length}종 소스 레시피
        </p>
        <h1 className="mt-2 text-[28px] leading-[1.2] font-extrabold tracking-tight sm:text-5xl sm:leading-[1.15]">
          오늘 찍어 먹을 소스,
          <br />
          <span className="text-chili">체크하면서</span> 만들어요
        </h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
          소스바 앞에서 레시피를 열고, 담은 재료를 하나씩 눌러 지워 가면 돼요. 마음에 든 조합은 내 소스로 저장해 두세요.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link to="/my/new" className="rounded-xl bg-chili px-5 py-3 text-sm font-bold text-white transition hover:bg-chili/90 active:scale-[0.98]">
            나만의 소스 만들기
          </Link>
          <Link to="/tips" className="text-sm font-bold underline decoration-line decoration-2 underline-offset-4 transition-colors hover:decoration-chili">
            소스바 꿀팁 보기
          </Link>
        </div>
      </section>

      <div className="sticky top-14 z-20 -mx-4 bg-bg px-4 pt-1 pb-3 [@media(max-height:500px)]:static">
        <div className="no-scrollbar flex gap-5 overflow-x-auto border-b border-line sm:gap-7" role="tablist">
          {CATS.map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={cat === c.id}
              onClick={() => set('cat', c.id === 'all' ? '' : c.id)}
              className={`-mb-px shrink-0 border-b-2 py-3 text-[15px] font-bold whitespace-nowrap transition-colors ${cat === c.id ? 'border-chili text-ink' : 'border-transparent text-muted hover:text-ink'}`}
            >
              {c.label} <span className="font-medium tabular-nums opacity-50">{counts[c.id]}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-col gap-2 md:flex-row md:items-center">
          <SearchInput
            value={q}
            onLive={setLive}
            onCommit={(v) => set('q', v)}
            placeholder="소스 이름, 재료, 해시태그 검색"
            className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-[15px] outline-none placeholder:text-muted focus:border-ink/50 md:w-72"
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
            <span className="w-8 shrink-0 text-xs font-bold text-muted">구분</span>
            <div className="no-scrollbar -mr-4 flex gap-1.5 overflow-x-auto pr-4 md:mr-0 md:pr-0">
              {KINDS.map((k) => {
                const on = kind === k.id
                return (
                  <button
                    key={k.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set('kind', on ? '' : k.id)}
                    className={`shrink-0 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors active:scale-[0.97] ${on ? 'border-ink bg-ink text-bg' : 'border-line bg-surface text-ink hover:border-ink/40'}`}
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
            <span className="w-8 shrink-0 text-xs font-bold text-muted">탕별</span>
            <div className="no-scrollbar -mr-4 flex gap-1.5 overflow-x-auto pr-4 md:mr-0 md:pr-0">
              {soupChips.map((s) => {
                const on = soup === s.id
                return (
                  <button
                    key={s.id || 'any'}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set('soup', on ? '' : s.id)}
                    className={`shrink-0 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors active:scale-[0.97] ${on ? 'border-ink bg-ink text-bg' : 'border-line bg-surface text-ink hover:border-ink/40'}`}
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
        <div className="rounded-2xl border border-line px-6 py-14 text-center">
          <p className="font-bold">
            {cat === 'my' && !term && !tag ? '아직 저장한 소스가 없어요' : soup && !term && !tag ? `${soup} 추천 레시피는 준비 중이에요` : '조건에 맞는 소스가 없어요'}
          </p>
          <p className="mt-1 text-sm text-muted">
            {cat === 'my' && !term && !tag
              ? '소스 카드의 ☆를 눌러 즐겨찾기하거나, 소스바 재료를 체크해 나만의 소스를 만들어보세요.'
              : soup && !term && !tag
                ? '나만의 소스 만들기에서 탕을 골라 직접 레시피를 저장해보세요.'
                : '검색어나 해시태그를 바꿔보세요.'}
          </p>
          <Link to="/my/new" className="mt-5 inline-block rounded-xl bg-chili px-5 py-3 text-sm font-bold text-white transition hover:bg-chili/90 active:scale-[0.98]">
            나만의 소스 만들기
          </Link>
        </div>
      )}
    </div>
  )
}
