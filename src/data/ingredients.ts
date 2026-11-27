import type { Brand, Ingredient, Unit } from '../types'

type Row = [id: string, name: string, unit?: Unit, heat?: number]

function group(brand: Brand, name: string, rows: Row[]): Ingredient[] {
  return rows.map(([id, n, unit = '스푼', heat]) => ({ id, brand, name: n, group: name, unit, heat }))
}

export const BRANDS: Record<Brand, { name: string; short: string }> = {
  haidilao: { name: '하이디라오', short: '하이디라오' },
  yongga: { name: '용가훠궈', short: '용가' },
}

export const INGREDIENTS: Ingredient[] = [
  // 하이디라오 소스바
  ...group('haidilao', '기본 소스·장류', [
    ['h-peanut', '땅콩참깨소스(땅콩소스)'],
    ['h-soy', '간장소스'],
    ['h-oyster', '굴소스'],
    ['h-chili', '스위트 칠리소스'],
    ['h-beef', '오향우육(볶음 소고기장)', '스푼', 0.2],
    ['h-minced', '다진 고기'],
    ['h-bean', '발효콩장'],
    ['h-tofu', '발효두부소스'],
    ['h-chive', '부추꽃장(구채장)'],
    ['h-mushroom', '버섯소스'],
    ['h-hotpot', '청유 훠궈소스', '스푼', 1],
    ['h-mangu', '만구향', '스푼', 1],
    ['h-meatball', '완자소스'],
  ]),
  ...group('haidilao', '오일·식초류', [
    ['h-chilioil', '고추기름(라유)', '스푼', 1],
    ['h-sesameoil', '참기름'],
    ['h-vinegar', '중국식초(흑식초)'],
    ['h-sichuan', '산초기름', '스푼', 0.5],
  ]),
  ...group('haidilao', '향신료·시즈닝', [
    ['h-mala', '마라시즈닝', '스푼', 1.5],
    ['h-chilipowder', '고춧가루', '티스푼', 1.2],
    ['h-salt', '소금', '티스푼'],
    ['h-sugar', '설탕', '티스푼'],
    ['h-sesame', '참깨', '티스푼'],
  ]),
  ...group('haidilao', '다진 채소·고명', [
    ['h-garlic', '다진 마늘'],
    ['h-scallion', '다진 파'],
    ['h-onion', '다진 양파'],
    ['h-cilantro', '고수'],
    ['h-thai', '태국고추', '스푼', 1.5],
    ['h-cheongyang', '청양고추', '스푼', 1.2],
    ['h-peanuts', '땅콩(다진 땅콩)'],
    ['h-soybean', '튀긴 대두'],
  ]),

  // 용가훠궈 소스바
  ...group('yongga', '베이스·장류', [
    ['y-sesame-sauce', '용가참깨소스'],
    ['y-chili', '스위트칠리소스'],
    ['y-oyster', '굴소스'],
    ['y-seasoy', '해산물간장'],
    ['y-beef', '매콤 소고기 볶음장', '스푼', 0.4],
    ['y-douchi', '칠리두시소스', '스푼', 0.6],
    ['y-mushroom', '버섯 볶음장'],
    ['y-tofu', '발효두부'],
    ['y-chive', '부추소스'],
  ]),
  ...group('yongga', '오일·식초·단맛', [
    ['y-chilioil', '고추기름', '스푼', 1],
    ['y-sesameoil', '참기름'],
    ['y-mayu', '마유', '스푼', 0.8],
    ['y-vinegar', '백식초'],
    ['y-blackvinegar', '중국 흑초'],
    ['y-balsamic', '발사믹식초'],
    ['y-sugar', '설탕'],
  ]),
  ...group('yongga', '고명·향신료', [
    ['y-garlic', '다진마늘'],
    ['y-scallion', '다진파'],
    ['y-thai', '태국고추', '스푼', 1.5],
    ['y-chilipowder', '고춧가루', '스푼', 1.2],
    ['y-pickledchili', '고추장아찌', '스푼', 1],
    ['y-peanutpowder', '땅콩가루(땅콩분태)'],
    ['y-sesame', '참깨'],
    ['y-cilantro', '고수'],
  ]),
]

export const INGREDIENT_MAP = new Map(INGREDIENTS.map((i) => [i.id, i]))

export function ingredientsOf(brand: Brand) {
  const list = INGREDIENTS.filter((i) => i.brand === brand)
  const groups: { name: string; items: Ingredient[] }[] = []
  for (const ing of list) {
    let g = groups.find((x) => x.name === ing.group)
    if (!g) groups.push((g = { name: ing.group, items: [] }))
    g.items.push(ing)
  }
  return groups
}

export const PRESET_TAGS = ['달콤', '매콤', '고소', '새콤', '짭짤', '감칠맛', '얼얼', '마늘듬뿍', '순한맛', '고수러버']
