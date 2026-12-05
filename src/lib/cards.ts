import type { CardModel } from '../components/SauceCard'
import { DETAILS } from '../data/details'
import { INGREDIENT_MAP } from '../data/ingredients'
import { GROUP_MAP } from '../data/groups'
import { RECIPE_MAP } from '../data/recipes'
import type { MySauce, Recipe, RecipeItem, SauceGroup } from '../types'
import { autoSpice } from './spice'

export function mySauceEmoji(items: RecipeItem[]) {
  const ids = new Set(items.map((i) => i.id))
  const garlic = items.find((i) => i.id.endsWith('-garlic'))
  if (autoSpice(items) >= 3) return '🌶️'
  if (garlic?.amount && garlic.amount >= 2) return '🧄'
  if (ids.has('h-peanut') || ids.has('y-sesame-sauce')) return '🥜'
  if (ids.has('h-vinegar') || ids.has('y-vinegar') || ids.has('y-blackvinegar')) return '🍋'
  return '🥣'
}

export function mySpice(s: MySauce) {
  return s.spiceAuto ? autoSpice(s.items) : s.spice
}

export function recipeCard(r: Recipe): CardModel {
  return {
    key: r.id, to: `/sauce/${r.id}`, brand: r.brand, name: r.name, by: r.by, emoji: r.emoji,
    spice: r.spice, tags: r.tags, count: r.items.length, badge: r.kind === 'official' ? '대표' : undefined,
    summary: DETAILS[r.id]?.summary, favId: r.id,
  }
}

export function groupMembers(g: SauceGroup) {
  return g.members.map((m) => RECIPE_MAP.get(m.id)).filter((r): r is Recipe => !!r)
}

export function groupCard(g: SauceGroup): CardModel {
  const members = groupMembers(g)
  return {
    key: `group-${g.id}`, to: `/sauce/${g.id}`, brand: g.brand, name: g.name, by: g.by, emoji: g.emoji,
    spice: Math.max(0, ...members.map((r) => r.spice)), tags: g.tags, count: members.length,
    countLabel: `소스 ${members.length}종`, badge: '모아보기', summary: g.summary, favId: g.id,
  }
}

export function myCard(s: MySauce): CardModel {
  return {
    key: s.id, to: `/my/${s.id}`, brand: s.brand, name: s.name, by: '나만의 소스', emoji: mySauceEmoji(s.items),
    spice: mySpice(s), tags: s.tags, count: s.items.length, badge: 'MY',
  }
}

/** 검색어가 이름, 만든 사람, 해시태그, 재료 이름 중 하나에 들어있는지 */
export function matches(q: string, name: string, by: string, tags: string[], items: RecipeItem[]) {
  const n = q.trim().toLowerCase().replace(/^#/, '')
  if (!n) return true
  const hay = [name, by, ...tags, ...items.map((i) => INGREDIENT_MAP.get(i.id)?.name ?? '')].join(' ').toLowerCase()
  return hay.includes(n)
}

/** 즐겨찾기 id 목록 → 카드 (레시피·묶음, 추가한 순서 그대로) */
export function favoriteCards(ids: string[]): CardModel[] {
  return ids.flatMap((id) => {
    const r = RECIPE_MAP.get(id)
    if (r) return [recipeCard(r)]
    const g = GROUP_MAP.get(id)
    return g ? [groupCard(g)] : []
  })
}
