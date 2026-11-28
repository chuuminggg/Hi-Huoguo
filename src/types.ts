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

export const HAIDILAO_SOUPS = ['청유훠궈', '소기름훠궈', '우유마라', '삼선탕', '삼계탕', '후추탕', '버섯탕', '토마토탕'] as const
export const YONGGA_SOUPS = ['마라홍탕', '사골탕', '토마토탕', '버섯탕', '청고추탕'] as const
export const SOUPS_BY_BRAND: Record<Brand, readonly BrothSoup[]> = { haidilao: HAIDILAO_SOUPS, yongga: YONGGA_SOUPS }
export type BrothSoup = (typeof HAIDILAO_SOUPS)[number] | (typeof YONGGA_SOUPS)[number]
export type Soup = BrothSoup | '모든 탕'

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
  /** 어울리는 탕을 고른 이유 한 줄 */
  soupNote?: string
  /** 없으면 출처 줄을 숨긴다 */
  source?: { label: string; url?: string }
}

/** 상세 페이지 설명 (src/data/details.ts) */
export interface RecipeDetail {
  /** 카드에 보이는 한 줄 요약 */
  summary: string
  intro?: string[]
  steps?: string[]
  notes?: { label: string; text: string }[]
  fitFor?: string[]
  video?: { label: string; url?: string }
  /** 리뷰 탭 맨 위에 고정되는 운영자 후기 */
  review?: { title: string; body: string[]; by: string }
}

/** 여러 레시피를 묶어 보여주는 페이지 (라이즈 6인, 세훈 2종 등) */
export interface SauceGroup {
  id: string
  brand: Brand
  name: string
  by: string
  emoji: string
  summary: string
  tags: string[]
  intro: string[]
  members: { id: string; base?: string; feature: string }[]
  /** 멤버 비교 표를 보여줄지 */
  compare?: boolean
  pointsTitle?: string
  points?: string[]
  outro?: string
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
  /** 소스가 아닌 탕 레시피일 때 고른 탕 */
  soup?: BrothSoup
  createdAt: number
  updatedAt: number
}

/** 꿀팁 게시판 */
export const TIP_CATEGORIES = {
  notice: { label: '공지', emoji: '📌' },
  broth: { label: '탕 조합·셀프 탕', emoji: '🍲' },
  menu: { label: '응용 메뉴', emoji: '🍜' },
  order: { label: '주문·할인', emoji: '💸' },
  request: { label: '직원요청', emoji: '🙋' },
  free: { label: '자유', emoji: '💬' },
} as const
export type TipCategory = keyof typeof TIP_CATEGORIES

export interface TipPost {
  id: string
  category: TipCategory
  /** 없으면 매장 공통 */
  brand?: Brand
  title: string
  /** 간단 서식: "## 소제목", "- 목록", "1. 순서", 빈 줄로 문단 구분 */
  body: string
  pinned?: boolean
  /** 앱에서 기본 제공하는 글 (수정·삭제 불가) */
  official?: boolean
  createdAt: number
  updatedAt: number
}
