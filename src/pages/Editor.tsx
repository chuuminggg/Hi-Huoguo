import { useMemo, useState, type KeyboardEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BrandBadge, SpiceBadge, Tag, Thumb } from '../components/Bits'
import { useToast } from '../components/Toast'
import { BRANDS, INGREDIENT_MAP, PRESET_TAGS, ingredientsOf } from '../data/ingredients'
import { RECIPE_MAP } from '../data/recipes'
import { mySauceEmoji } from '../lib/cards'
import { formatAmount, formatItem } from '../lib/format'
import { autoSpice } from '../lib/spice'
import { getMySauce, newId, saveMySauce } from '../lib/storage'
import { SOUPS_BY_BRAND, type Brand, type BrothSoup, type MySauce, type RecipeItem, type SpiceLevel, type Unit } from '../types'
import { BackLink } from './RecipeDetail'
import NotFound from './NotFound'

const MAX_TAGS = 5
const MAX_TAG_LEN = 10
const MAX_NAME = 20
const MAX_MEMO = 60

interface Draft {
  id?: string
  brand: Brand
  name: string
  tags: string[]
  items: RecipeItem[]
  spice: SpiceLevel
  spiceAuto: boolean
  memo: string
  basedOn?: string
  soup?: BrothSoup
  createdAt?: number
}

function initialDraft(editId: string | undefined, params: URLSearchParams): Draft | null {
  if (editId) {
    const s = getMySauce(editId)
    return s ? { ...s } : null
  }
  const from = params.get('from')
  const r = from ? RECIPE_MAP.get(from) : undefined
  if (r) {
    return {
      brand: r.brand,
      name: `${r.name} 변형`.slice(0, MAX_NAME),
      tags: r.tags.slice(0, MAX_TAGS),
      items: r.items.map((it) => ({ id: it.id, amount: it.amount ?? 0.5, unit: it.unit })),
      spice: r.spice,
      spiceAuto: true,
      memo: '',
      basedOn: r.id,
    }
  }
  const b = params.get('brand')
  return { brand: b === 'yongga' ? 'yongga' : 'haidilao', name: '', tags: [], items: [], spice: 0, spiceAuto: true, memo: '' }
}

const stepOf = (u: Unit) => (u === '꼬집' ? 1 : 0.5)

export default function Editor() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const toast = useToast()
  const [draft, setDraft] = useState<Draft | null>(() => initialDraft(id, params))
  const [pendingBrand, setPendingBrand] = useState<Brand | null>(null)
  const [tagInput, setTagInput] = useState('')
  const [tried, setTried] = useState(false)

  const groups = useMemo(() => (draft ? ingredientsOf(draft.brand) : []), [draft?.brand])
  if (!draft) return <NotFound message="수정할 소스를 찾을 수 없어요" />

  const d = draft
  const patch = (p: Partial<Draft>) => setDraft({ ...d, ...p })
  const itemMap = new Map(d.items.map((i) => [i.id, i]))
  const spice = d.spiceAuto ? autoSpice(d.items) : d.spice
  const errors = {
    name: !d.name.trim() ? '소스 이름을 입력해주세요' : '',
    items: d.items.length === 0 ? '재료를 1가지 이상 담아주세요' : '',
  }

  // 매장을 바꾸면 그 매장에 없는 탕 선택은 해제한다
  const brandPatch = (b: Brand): Partial<Draft> => ({
    brand: b,
    soup: d.soup && SOUPS_BY_BRAND[b].includes(d.soup) ? d.soup : undefined,
  })
  const chooseBrand = (b: Brand) => {
    if (b === d.brand) return
    if (d.items.length > 0) setPendingBrand(b)
    else patch(brandPatch(b))
  }

  const toggleItem = (ingId: string) => {
    if (itemMap.has(ingId)) patch({ items: d.items.filter((i) => i.id !== ingId) })
    else {
      const ing = INGREDIENT_MAP.get(ingId)!
      patch({ items: [...d.items, { id: ingId, amount: ing.unit === '티스푼' ? 1 : 0.5, unit: ing.unit }] })
    }
  }

  const bump = (ingId: string, dir: 1 | -1) => {
    patch({
      items: d.items.map((i) => {
        if (i.id !== ingId) return i
        const step = stepOf(i.unit)
        const a = i.amount ?? step
        const next = dir > 0 ? Math.floor(a / step + 1e-9) * step + step : Math.ceil(a / step - 1e-9) * step - step
        return { ...i, amount: Math.min(10, Math.max(step, Math.round(next * 100) / 100)) }
      }),
    })
  }

  const addTag = (raw: string) => {
    const t = raw.trim().replace(/^#+/, '').replace(/\s+/g, '').slice(0, MAX_TAG_LEN)
    if (!t) return
    if (d.tags.includes(t)) return setTagInput('')
    if (d.tags.length >= MAX_TAGS) return toast(`해시태그는 ${MAX_TAGS}개까지 달 수 있어요`)
    patch({ tags: [...d.tags, t] })
    setTagInput('')
  }
  const toggleTag = (t: string) => (d.tags.includes(t) ? patch({ tags: d.tags.filter((x) => x !== t) }) : addTag(t))
  const onTagKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(tagInput)
    } else if (e.key === 'Backspace' && !tagInput && d.tags.length) {
      patch({ tags: d.tags.slice(0, -1) })
    }
  }

  const save = () => {
    setTried(true)
    if (errors.name || errors.items) {
      toast(errors.items || errors.name)
      return
    }
    const now = Date.now()
    const sauce: MySauce = {
      id: d.id ?? newId(),
      brand: d.brand,
      name: d.name.trim(),
      tags: d.tags,
      items: d.items,
      spice,
      spiceAuto: d.spiceAuto,
      memo: d.memo.trim(),
      basedOn: d.basedOn,
      ...(d.soup ? { soup: d.soup } : {}),
      createdAt: d.createdAt ?? now,
      updatedAt: now,
    }
    saveMySauce(sauce)
    toast(d.id ? '수정했어요' : '내 소스에 저장했어요')
    nav(`/my/${sauce.id}`, { replace: true })
  }

  const customTags = d.tags.filter((t) => !PRESET_TAGS.includes(t))
  const basedOn = d.basedOn ? RECIPE_MAP.get(d.basedOn) : undefined

  return (
    <div>
      <BackLink />
      <h1 className="mt-2 text-2xl font-extrabold">{d.id ? '내 소스 수정' : '나만의 소스 만들기'}</h1>
      {basedOn && <p className="mt-1 text-sm text-muted">「{basedOn.name}」 레시피에서 시작했어요</p>}

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start">
        {/* 왼쪽: 브랜드 + 재료 체크리스트 */}
        <div className="space-y-4">
          <section className="rounded-3xl border border-line bg-surface p-4 sm:p-5">
            <h2 className="font-bold">1. 어느 매장 소스바인가요?</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(Object.keys(BRANDS) as Brand[]).map((b) => {
                const on = d.brand === b
                const color = b === 'haidilao' ? 'border-chili bg-chili-soft text-chili' : 'border-broth bg-broth-soft text-broth'
                return (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={on}
                    onClick={() => chooseBrand(b)}
                    className={`rounded-2xl border-2 px-4 py-3 font-bold transition ${on ? color : 'border-line text-muted'}`}
                  >
                    {BRANDS[b].name}
                  </button>
                )
              })}
            </div>
            {pendingBrand && (
              <div className="mt-3 rounded-2xl bg-surface-2 p-3 text-sm">
                <p>
                  {BRANDS[pendingBrand].name}(으)로 바꾸면 담은 재료 {d.items.length}가지가 비워져요.
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      patch({ ...brandPatch(pendingBrand), items: [] })
                      setPendingBrand(null)
                    }}
                    className="rounded-full bg-chili px-4 py-1.5 font-bold text-white"
                  >
                    바꾸기
                  </button>
                  <button type="button" onClick={() => setPendingBrand(null)} className="rounded-full border border-line px-4 py-1.5 font-bold">
                    취소
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-line bg-surface p-4 sm:p-5">
            <h2 className="font-bold">
              탕 선택 <span className="text-sm font-normal text-muted">(소스가 아닌 경우 선택)</span>
            </h2>
            <p className="text-sm text-muted">찍어 먹는 소스가 아니라 탕에 넣는 레시피라면 탕을 골라주세요. 다시 누르면 해제돼요.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SOUPS_BY_BRAND[d.brand].map((s) => {
                const on = d.soup === s
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={on}
                    onClick={() => patch({ soup: on ? undefined : s })}
                    className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${on ? 'border-broth bg-broth text-white' : 'border-line bg-surface text-ink hover:border-broth/60'}`}
                  >
                    🍲 {s}
                  </button>
                )
              })}
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-surface p-4 sm:p-5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-bold">2. 소스바 재료 담기</h2>
              <span className="text-sm font-bold text-chili">{d.items.length}가지 담음</span>
            </div>
            <p className="text-sm text-muted">체크하고 양을 조절하세요. 0.5스푼 단위예요.</p>
            {tried && errors.items && <p className="mt-2 text-sm font-semibold text-chili">{errors.items}</p>}

            {groups.map((g) => (
              <div key={g.name} className="mt-5">
                <h3 className="text-xs font-bold tracking-wide text-muted">{g.name}</h3>
                <ul className="mt-1 divide-y divide-line">
                  {g.items.map((ing) => {
                    const item = itemMap.get(ing.id)
                    const on = !!item
                    return (
                      <li key={ing.id} className="flex min-h-14 items-center gap-3 py-2">
                        <label className="flex flex-1 cursor-pointer items-center gap-3">
                          <input type="checkbox" checked={on} onChange={() => toggleItem(ing.id)} className="peer sr-only" />
                          <span
                            aria-hidden
                            className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 text-sm font-black transition peer-focus-visible:ring-2 peer-focus-visible:ring-chili ${on ? 'border-chili bg-chili text-white' : 'border-line bg-bg text-transparent'}`}
                          >
                            ✓
                          </span>
                          <span className={`font-medium ${on ? '' : 'text-ink/80'}`}>{ing.name}</span>
                        </label>
                        {item && (
                          <div className="flex shrink-0 items-center rounded-full bg-surface-2 p-0.5">
                            <button
                              type="button"
                              aria-label={`${ing.name} 줄이기`}
                              onClick={() => bump(ing.id, -1)}
                              className="grid h-8 w-8 place-items-center rounded-full text-lg font-bold text-muted active:bg-line"
                            >
                              −
                            </button>
                            <span className="min-w-16 text-center text-sm font-bold tabular-nums text-chili">
                              {formatAmount(item.amount ?? 0)}
                              <span className="text-xs font-semibold">{item.unit}</span>
                            </span>
                            <button
                              type="button"
                              aria-label={`${ing.name} 늘리기`}
                              onClick={() => bump(ing.id, 1)}
                              className="grid h-8 w-8 place-items-center rounded-full text-lg font-bold text-chili active:bg-line"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </section>
        </div>

        {/* 오른쪽: 내 소스 그릇 + 이름·해시태그 */}
        <div className="space-y-4 lg:sticky lg:top-20">
          <section className="rounded-3xl border border-line bg-surface p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <Thumb brand={d.brand} emoji={mySauceEmoji(d.items)} />
              <div className="min-w-0">
                <BrandBadge brand={d.brand} small />
                <p className="mt-1 truncate font-bold">{d.name.trim() || '이름 없는 소스'}</p>
                <SpiceBadge level={spice} />
              </div>
            </div>
            {d.soup && <p className="mt-3 text-sm font-semibold text-broth">🍲 {d.soup}용 레시피</p>}
            <h2 className="mt-4 text-xs font-bold text-muted">내 소스 그릇</h2>
            {d.items.length ? (
              <ul className="mt-1 space-y-1 text-sm">
                {d.items.map((it) => (
                  <li key={it.id} className="flex justify-between gap-2">
                    <span className="truncate">{INGREDIENT_MAP.get(it.id)?.name}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-muted">{formatItem(it)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-muted">아직 비어 있어요. 왼쪽(모바일은 위)에서 재료를 체크하세요.</p>
            )}
          </section>

          <section className="space-y-5 rounded-3xl border border-line bg-surface p-4 sm:p-5">
            <h2 className="font-bold">3. 이름과 해시태그</h2>
            <div>
              <label htmlFor="name" className="text-sm font-semibold">
                소스 이름
              </label>
              <input
                id="name"
                value={d.name}
                maxLength={MAX_NAME}
                onChange={(e) => patch({ name: e.target.value })}
                placeholder="예: 마늘폭탄 고소소스"
                className={`mt-1 w-full rounded-2xl border bg-bg px-4 py-3 text-[15px] outline-none focus:border-chili ${tried && errors.name ? 'border-chili' : 'border-line'}`}
              />
              <div className="mt-1 flex justify-between text-xs text-muted">
                <span className="text-chili">{tried ? errors.name : ''}</span>
                <span>
                  {d.name.length}/{MAX_NAME}
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold">해시태그</span>
                <span className="text-xs text-muted">
                  {d.tags.length}/{MAX_TAGS}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PRESET_TAGS.map((t) => (
                  <Tag key={t} active={d.tags.includes(t)} onClick={() => toggleTag(t)}>
                    {t}
                  </Tag>
                ))}
                {customTags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTag(t)}
                    className="rounded-full border border-chili bg-chili px-3 py-1.5 text-sm font-medium text-white"
                    aria-label={`${t} 해시태그 지우기`}
                  >
                    #{t} ✕
                  </button>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={onTagKey}
                  maxLength={MAX_TAG_LEN + 1}
                  placeholder="직접 입력 (예: 해장용)"
                  disabled={d.tags.length >= MAX_TAGS}
                  className="min-w-0 flex-1 rounded-2xl border border-line bg-bg px-4 py-2.5 text-[15px] outline-none focus:border-chili disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => addTag(tagInput)}
                  disabled={!tagInput.trim() || d.tags.length >= MAX_TAGS}
                  className="rounded-2xl bg-ink px-4 text-sm font-bold text-bg disabled:opacity-30"
                >
                  추가
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold">맵기</span>
                <label className="flex items-center gap-1.5 text-xs text-muted">
                  <input
                    type="checkbox"
                    checked={d.spiceAuto}
                    onChange={(e) => patch({ spiceAuto: e.target.checked, spice })}
                    className="accent-chili"
                  />
                  재료로 자동 계산
                </label>
              </div>
              <div className="mt-2 grid grid-cols-4 gap-1 rounded-2xl bg-surface-2 p-1">
                {([0, 1, 2, 3] as SpiceLevel[]).map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    aria-pressed={spice === lv}
                    onClick={() => patch({ spice: lv, spiceAuto: false })}
                    className={`rounded-xl py-2 text-sm font-bold transition ${spice === lv ? 'bg-surface text-chili shadow-sm' : 'text-muted'}`}
                  >
                    {lv === 0 ? '순한맛' : '🌶'.repeat(lv)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="memo" className="text-sm font-semibold">
                한 줄 꿀팁 <span className="font-normal text-muted">(선택)</span>
              </label>
              <input
                id="memo"
                value={d.memo}
                maxLength={MAX_MEMO}
                onChange={(e) => patch({ memo: e.target.value })}
                placeholder="예: 마라홍탕이랑 최고, 땅콩소스 먼저 담기"
                className="mt-1 w-full rounded-2xl border border-line bg-bg px-4 py-3 text-[15px] outline-none focus:border-chili"
              />
            </div>

            <button
              type="button"
              onClick={save}
              className="hidden w-full rounded-2xl bg-chili py-3.5 font-bold text-white transition active:scale-[0.98] lg:block"
            >
              {d.id ? '수정 완료' : '내 소스에 저장'}
            </button>
          </section>
        </div>
      </div>

      {/* 모바일·태블릿 하단 저장 바 */}
      <div style={{ bottom: "calc(60px + env(safe-area-inset-bottom))" }} className="fixed inset-x-0 z-20 border-t border-line bg-surface/95 px-4 py-2.5 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <div className="min-w-0 flex-1 text-sm">
            <span className="font-bold">{d.items.length}가지</span>
            <span className="text-muted"> 담음 · </span>
            <SpiceBadge level={spice} />
          </div>
          <button type="button" onClick={save} className="rounded-2xl bg-chili px-6 py-3 text-sm font-bold text-white active:scale-[0.98]">
            {d.id ? '수정 완료' : '저장'}
          </button>
        </div>
      </div>
      <div className="h-16 lg:hidden" />
    </div>
  )
}
