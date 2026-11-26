import { INGREDIENT_MAP } from '../data/ingredients'
import { SOUPS_BY_BRAND, UNITS, type Brand, type BrothSoup, type MySauce, type RecipeItem, type SpiceLevel } from '../types'

interface Packed {
  v: 1
  b: 'h' | 'y'
  n: string
  t: string[]
  i: [string, number | null, number][]
  s: SpiceLevel
  a: 0 | 1
  m?: string
  /** 탕 */
  p?: string
}

function toB64Url(s: string) {
  const bytes = new TextEncoder().encode(s)
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromB64Url(s: string) {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'))
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
}

export function encodeSauce(s: MySauce) {
  const p: Packed = {
    v: 1,
    b: s.brand === 'haidilao' ? 'h' : 'y',
    n: s.name,
    t: s.tags,
    i: s.items.map((it) => [it.id, it.amount, UNITS.indexOf(it.unit)]),
    s: s.spice,
    a: s.spiceAuto ? 1 : 0,
    ...(s.memo ? { m: s.memo } : {}),
    ...(s.soup ? { p: s.soup } : {}),
  }
  return toB64Url(JSON.stringify(p))
}

export type SharedSauce = Omit<MySauce, 'id' | 'createdAt' | 'updatedAt'>

export function decodeSauce(data: string): SharedSauce | null {
  try {
    const p = JSON.parse(fromB64Url(data)) as Packed
    if (p.v !== 1 || !Array.isArray(p.i)) return null
    const brand: Brand = p.b === 'h' ? 'haidilao' : 'yongga'
    const items: RecipeItem[] = p.i
      .filter(([id]) => INGREDIENT_MAP.get(id)?.brand === brand)
      .map(([id, amount, u]) => ({ id, amount: typeof amount === 'number' ? amount : null, unit: UNITS[u] ?? '스푼' }))
    return {
      brand,
      name: String(p.n ?? '').slice(0, 30) || '이름 없는 소스',
      tags: (p.t ?? []).map(String).slice(0, 5),
      items,
      spice: ([0, 1, 2, 3].includes(p.s) ? p.s : 0) as SpiceLevel,
      spiceAuto: p.a === 1,
      memo: String(p.m ?? '').slice(0, 80),
      ...(SOUPS_BY_BRAND[brand].includes(p.p as BrothSoup) ? { soup: p.p as BrothSoup } : {}),
    }
  } catch {
    return null
  }
}

export function shareUrl(s: MySauce) {
  return `${location.origin}/share?d=${encodeSauce(s)}`
}

export async function shareLink(url: string, title: string): Promise<'shared' | 'copied' | 'failed'> {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title, url })
      return 'shared'
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'shared'
    }
  }
  try {
    await navigator.clipboard.writeText(url)
    return 'copied'
  } catch {
    return 'failed'
  }
}
