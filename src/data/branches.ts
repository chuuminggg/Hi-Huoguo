// 용가훠궈 지점별 소스바 배치 (api/branch-layout.js가 내려주는 데이터의 타입과 지점 목록)
//
// 소스바 칸(slot)은 용가 공식 사이트의 categoryId 체계를 그대로 쓴다.
// 우리 재료 id(y-*)는 YONGGA_CATEGORY로 categoryId에 대응시킨다.

export interface Branch {
  id: string
  name: string
}

export const YONGGA_BRANCHES: Branch[] = [
  { id: 'gangnam', name: '강남' },
  { id: 'myeongdong', name: '명동' },
  { id: 'konkuk', name: '건대' },
  { id: 'daehangno', name: '대학로' },
  { id: 'ansan', name: '안산' },
  { id: 'cheonan', name: '천안' },
  { id: 'incheon-guwol', name: '인천구월' },
  { id: 'daegu-dongseongro', name: '대구동성로' },
  { id: 'busan-seomyeon', name: '부산서면' },
  { id: 'daejeon', name: '대전' },
  { id: 'busan-haeundae', name: '부산해운대' },
  { id: 'branch-25976e96', name: '광주충장로' },
  { id: 'branch-654ca57f', name: '잠실방이' },
  { id: 'branch-826ed5a8', name: '동대문현대아울렛' },
  { id: 'branch-c608e227', name: '울산삼산' },
]

/** 우리 재료 id → 용가 소스바 categoryId */
export const YONGGA_CATEGORY: Record<string, string> = {
  'y-sesame-sauce': 'sesame-sauce',
  'y-chili': 'sweet-chili-sauce',
  'y-oyster': 'oyster-sauce',
  'y-seasoy': 'seafood-soy',
  'y-beef': 'spicy-meat-sauce',
  'y-douchi': 'chili-doushi-sauce',
  'y-mushroom': 'mushroom-sauce',
  'y-tofu': 'fermented-tofu',
  'y-chive': 'chive-sauce',
  'y-chilioil': 'chili-oil',
  'y-sesameoil': 'sesame-oil',
  'y-mayu': 'horse-oil',
  'y-vinegar': 'white-vinegar',
  'y-blackvinegar': 'chinese-vinegar',
  'y-balsamic': 'balsamic',
  'y-sugar': 'sugar',
  'y-garlic': 'minced-garlic',
  'y-scallion': 'minced-onion',
  'y-thai': 'thai-pepper',
  'y-chilipowder': 'chili-powder',
  'y-pickledchili': 'pickled-pepper',
  'y-peanutpowder': 'peanut-powder',
  'y-sesame': 'sesame',
  'y-cilantro': 'cilantro',
}

/** 소스바 한 칸. 접시(dish)는 2줄(row 0·1), 병(bottle)은 한 줄 */
export interface Slot {
  sauceId: string
  sauceName: string
  categoryId: string
  col: number
  row?: number
  /** large: 양 끝의 큰 통 (col<=0이면 왼쪽, 아니면 오른쪽) */
  size?: 'normal' | 'large'
}

/** 한 지점 안의 소스바 하나 (예: "A 소스바 (2층)") */
export interface BarLayout {
  locationId: string
  locationName: string
  maxDishCols: number
  dishSlots: Slot[]
  bottleSlots: Slot[]
}

export interface BranchLayoutResponse {
  branch: string
  layouts: (BarLayout & { missing: string[] })[]
}
