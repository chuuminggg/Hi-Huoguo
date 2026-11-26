import { SOUPS_BY_BRAND, TIP_CATEGORIES, UNITS, type Brand, type BrothSoup, type MySauce, type RecipeItem, type SpiceLevel, type TipCategory, type TipPost } from '../types'

/**
 * localStorage에 저장된 데이터는 예전 버전 앱이 쓴 것일 수 있다.
 * 모양이 조금만 달라도 화면 전체가 죽으므로, 읽을 때 한 번 다듬고 못 쓰는 항목은 버린다.
 */
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d)
const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d)
const isBrand = (v: unknown): v is Brand => v === 'haidilao' || v === 'yongga'

function item(v: unknown): RecipeItem | null {
  if (!isObj(v) || typeof v.id !== 'string') return null
  const unit = (UNITS as readonly string[]).includes(v.unit as string) ? (v.unit as RecipeItem['unit']) : UNITS[0]
  const amount = v.amount === null ? null : num(v.amount, 1)
  return { id: v.id, amount, unit, ...(typeof v.note === 'string' ? { note: v.note } : {}) }
}

export function sanitizeSauce(v: unknown): MySauce | null {
  if (!isObj(v) || typeof v.id !== 'string') return null
  const brand: Brand = isBrand(v.brand) ? v.brand : 'haidilao'
  const now = Date.now()
  const spice = num(v.spice, 0)
  const soup = SOUPS_BY_BRAND[brand].includes(v.soup as BrothSoup) ? (v.soup as BrothSoup) : undefined
  return {
    id: v.id,
    brand,
    name: str(v.name, '이름 없는 소스') || '이름 없는 소스',
    tags: Array.isArray(v.tags) ? v.tags.filter((t): t is string => typeof t === 'string') : [],
    items: Array.isArray(v.items) ? v.items.map(item).filter((i): i is RecipeItem => !!i) : [],
    spice: (spice >= 0 && spice <= 3 ? Math.round(spice) : 0) as SpiceLevel,
    spiceAuto: typeof v.spiceAuto === 'boolean' ? v.spiceAuto : true,
    memo: str(v.memo),
    ...(typeof v.basedOn === 'string' ? { basedOn: v.basedOn } : {}),
    ...(soup ? { soup } : {}),
    createdAt: num(v.createdAt, now),
    updatedAt: num(v.updatedAt, now),
  }
}

export function sanitizeTip(v: unknown): TipPost | null {
  if (!isObj(v) || typeof v.id !== 'string') return null
  const now = Date.now()
  const category = (Object.keys(TIP_CATEGORIES) as TipCategory[]).includes(v.category as TipCategory) && v.category !== 'notice'
    ? (v.category as TipCategory)
    : (Object.keys(TIP_CATEGORIES).find((c) => c !== 'notice') as TipCategory)
  return {
    id: v.id,
    category,
    ...(isBrand(v.brand) ? { brand: v.brand } : {}),
    title: str(v.title, '제목 없음') || '제목 없음',
    body: str(v.body),
    createdAt: num(v.createdAt, now),
    updatedAt: num(v.updatedAt, now),
  }
}

export const sanitizeList = <T,>(raw: unknown, fn: (v: unknown) => T | null): T[] =>
  Array.isArray(raw) ? raw.map(fn).filter((x): x is T => x !== null) : []
