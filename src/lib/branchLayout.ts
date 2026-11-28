import { YONGGA_CATEGORY, type BarLayout, type BranchLayoutResponse, type Slot } from '../data/branches'
import type { RecipeItem } from '../types'

export type Side = 'left' | 'right'

/** 레시피 재료 + 소스바 categoryId */
export interface GuideStep {
  item: RecipeItem
  categoryId: string | undefined
}

export const toSteps = (items: RecipeItem[]): GuideStep[] => items.map((item) => ({ item, categoryId: YONGGA_CATEGORY[item.id] }))

export type LayoutState =
  | { status: 'loading' }
  | { status: 'ready'; layouts: BranchLayoutResponse['layouts'] }
  | { status: 'error' }

/** api/branch-layout.js 호출 */
export async function fetchBranchLayout(branch: string, steps: GuideStep[]): Promise<LayoutState> {
  const items = [...new Set(steps.map((s) => s.categoryId).filter(Boolean))].join(',')
  try {
    const res = await fetch(`/api/branch-layout?branch=${encodeURIComponent(branch)}&items=${encodeURIComponent(items)}`)
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) return { status: 'error' }
    const data = (await res.json()) as BranchLayoutResponse
    return Array.isArray(data.layouts) ? { status: 'ready', layouts: data.layouts } : { status: 'error' }
  } catch {
    return { status: 'error' }
  }
}

export const slotOf = (bar: BarLayout, categoryId: string | undefined): Slot | undefined =>
  categoryId ? [...bar.dishSlots, ...bar.bottleSlots].find((s) => s.categoryId === categoryId || s.sauceId === categoryId) : undefined

/**
 * 소스바를 한쪽 끝에서부터 훑어가며 담는 순서로 정렬한다.
 * 접시 칸 먼저(왼쪽→오른쪽, 위→아래), 그다음 병. 오른쪽에서 시작하면 열 순서를 뒤집는다.
 * 소스바에 없는 재료는 맨 뒤로 보낸다.
 */
export function sortBySide(steps: GuideStep[], bar: BarLayout, side: Side): GuideStep[] {
  const dir = side === 'left' ? 1 : -1
  type Pos = { group: number; col: number; row: number }
  const cmp = (a: Pos, b: Pos) => (a.group !== b.group ? a.group - b.group : a.col !== b.col ? (a.col - b.col) * dir : a.row - b.row)
  const pos = new Map<string, Pos>()
  const put = (key: string, p: Pos) => {
    const cur = pos.get(key)
    if (!cur || cmp(p, cur) < 0) pos.set(key, p)
  }
  for (const s of bar.dishSlots) {
    // 큰 통: col<0은 맨 왼쪽, 900 이상은 맨 오른쪽. 100 이상은 오프셋 표기
    const col = s.col < 0 ? -1 : s.col >= 900 ? 1e5 : s.col >= 100 ? s.col - 100 : s.col
    put(s.categoryId, { group: 0, col, row: s.row ?? 0 })
  }
  for (const s of bar.bottleSlots) put(s.categoryId, { group: 1, col: s.col, row: 0 })

  return [...steps].sort((a, b) => {
    const pa = a.categoryId ? pos.get(a.categoryId) : undefined
    const pb = b.categoryId ? pos.get(b.categoryId) : undefined
    if (pa && pb) return cmp(pa, pb)
    return pa ? -1 : pb ? 1 : 0
  })
}
