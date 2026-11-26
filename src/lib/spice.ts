import { INGREDIENT_MAP } from '../data/ingredients'
import type { RecipeItem, SpiceLevel, Unit } from '../types'

/** 단위를 스푼 기준으로 환산 */
const TO_SPOON: Record<Unit, number> = { 스푼: 1, 티스푼: 1 / 3, 꼬집: 0.1, 국자: 3, 바퀴: 0.5 }

export function heatScore(items: RecipeItem[]) {
  return items.reduce((sum, it) => {
    const heat = INGREDIENT_MAP.get(it.id)?.heat ?? 0
    const amount = it.amount ?? 0.3
    return sum + heat * amount * TO_SPOON[it.unit]
  }, 0)
}

export function autoSpice(items: RecipeItem[]): SpiceLevel {
  const s = heatScore(items)
  if (s <= 0.05) return 0
  if (s < 1.2) return 1
  if (s < 3) return 2
  return 3
}
