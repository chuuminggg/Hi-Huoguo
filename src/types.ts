export type Brand = 'haidilao' | 'yongga'

export const UNITS = ['스푼', '티스푼', '꼬집', '국자', '바퀴'] as const
export type Unit = (typeof UNITS)[number]

export interface Ingredient {
  id: string
  brand: Brand
  name: string
  group: string
  unit: Unit
  /** 1스푼당 매운 정도 가중치 (자동 맵기 계산용) */
  heat?: number
}

export interface RecipeItem {
  id: string
  amount: number | null
  unit: Unit
  /** "취향껏", "선택" 같은 보충 설명 */
  note?: string
}

export type SpiceLevel = 0 | 1 | 2 | 3

export const SOUPS = ['마라홍탕', '사골탕', '토마토탕', '버섯탕', '스키야키탕', '청고추탕'] as const
export type Soup = (typeof SOUPS)[number] | '모든 탕'

/** 용가 공식 사이트의 맛 정보 */
export interface Taste {
  numbing?: string
  sweetSalty?: string
  aroma?: string
  texture?: string
  cilantro?: boolean
}

export interface Recipe {
  id: string
  brand: Brand
  kind: 'official' | 'celeb'
  name: string
  by: string
  flavor: string
  spice: SpiceLevel
  tags: string[]
  emoji: string
  items: RecipeItem[]
  /** 어울리는 탕. '모든 탕'은 어느 탕에나 무난하다는 뜻 */
  soups?: Soup[]
  taste?: Taste
  tip?: string
  source: { label: string; url?: string }
}

export interface MySauce {
  id: string
  brand: Brand
  name: string
  tags: string[]
  items: RecipeItem[]
  spice: SpiceLevel
  spiceAuto: boolean
  memo: string
  basedOn?: string
  createdAt: number
  updatedAt: number
}
