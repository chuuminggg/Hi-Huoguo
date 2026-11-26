import type { RecipeItem } from '../types'

export function formatAmount(n: number) {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100)
}

export function formatItem(item: RecipeItem) {
  if (item.amount == null) return item.note ?? '취향껏'
  return `${formatAmount(item.amount)}${item.unit}`
}

export function spiceLabel(level: number) {
  return level === 0 ? '순한맛' : '🌶'.repeat(level)
}
