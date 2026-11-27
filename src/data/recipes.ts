import type { Recipe, RecipeItem, Unit } from '../types'

const x = (id: string, amount: number | null, unit: Unit = '스푼', note?: string): RecipeItem => ({ id, amount, unit, note })
const t = (id: string, amount: number) => x(id, amount, '티스푼')
const pinch = (id: string, amount = 1) => x(id, amount, '꼬집')
const free = (id: string, note = '취향껏') => x(id, null, '스푼', note)

const SAUCEPICK = { label: '소스픽 (saucepick.com)', url: 'https://saucepick.com/' }
const RIIZE = (slug: string) => ({ label: '소스픽 · 라이즈 소스', url: `https://saucepick.com/sauce/${slug}/` })
const YONGGA = (uuid: string) => ({ label: '용가 공식 소스 레시피', url: `https://sauce.yonggakorea.com/recipes/${uuid}` })

export const RECIPES: Recipe[] = [
  // ───────── 하이디라오 ─────────
  {
    id: 'hdl-ksauce', brand: 'haidilao', kind: 'official', name: 'K소스', by: '하이디라오 대표',
    flavor: '달콤·고소', spice: 1, tags: ['달콤', '고소', '매콤'], emoji: '⭐',
    items: [x('h-peanut', 1), x('h-chili', 2.5), x('h-scallion', 0.5), x('h-garlic', 0.5), x('h-sugar', 0.5, '스푼'), x('h-chilioil', 0.5), x('h-beef', 0.5, '스푼', '매운 소고기 소스')],
    tip: '최신 K소스. 스위트칠리소스를 넉넉히 넣어 달콤하게 즐기는 소스예요.',
    source: { label: '하이디라오 대표 소스' },
  },
  {
    id: 'hdl-majang', brand: 'haidilao', kind: 'official', name: '인기 마장소스', by: '하이디라오 대표',
    flavor: '고소·꾸덕', spice: 1, tags: ['고소'], emoji: '🥜',
    items: [x('h-peanut', 2), free('h-bean', '약간'), free('h-sugar', '약간'), x('h-onion', 1), free('h-garlic', '약간'), free('h-thai', '약간')],
    tip: '입문자 코스. 땅콩참깨소스 베이스라 처음 가도 실패 없는 소스예요.',
    source: { label: '하이디라오 대표 소스' },
  },
  {
    id: 'hdl-sesameoil', brand: 'haidilao', kind: 'official', name: '참기름 소스', by: '하이디라오 대표',
    flavor: '고소·향긋', spice: 0, tags: ['고소', '새콤', '마늘듬뿍', '순한맛'], emoji: '🫙',
    items: [x('h-sesameoil', 2), x('h-scallion', 2), x('h-onion', 2), x('h-garlic', 1), x('h-vinegar', 1), x('h-salt', 1, '스푼'), x('h-sugar', 0.5, '스푼')],
    tip: '향이 좋고 고소한 소스. 맑은 탕과 특히 잘 어울려요.',
    source: { label: '하이디라오 대표 소스' },
  },
  {
    id: 'hdl-ajeossi', brand: 'haidilao', kind: 'official', name: '아저씨 소스', by: '하이디라오 대표',
    flavor: '짭짤·매콤', spice: 3, tags: ['짭짤', '매콤', '감칠맛', '마늘듬뿍'], emoji: '🧔',
    items: [x('h-garlic', 1), x('h-scallion', 1), x('h-onion', 1), x('h-soy', 2), x('h-chilioil', 2), x('h-thai', 1), x('h-oyster', 1), free('h-sugar', '약간'), free('h-sesame', '약간')],
    tip: '모든 재료와 잘 어울리는 만능소스.',
    source: { label: '하이디라오 대표 소스' },
  },
  {
    id: 'hdl-geonhee', brand: 'haidilao', kind: 'celeb', name: '건희소스', by: '원어스 건희',
    flavor: '고소·칼칼', spice: 2, tags: ['고소', '매콤', '달콤'], emoji: '🥜',
    items: [x('h-peanut', 1), x('h-chili', 2.5), x('h-garlic', 0.5), x('h-scallion', 0.5), t('h-sesame', 1), t('h-peanuts', 1), t('h-chilipowder', 0.5), t('h-chilioil', 0.5), t('h-sugar', 0.3), t('h-beef', 0.5)],
    tip: '칠리소스를 넉넉히 넣는 게 포인트. 땅콩소스를 먼저 담고 나머지를 올린 뒤 30초 이상 섞어주세요.',
    source: { label: 'KBS 슈퍼맨이 돌아왔다 · 소스픽', url: SAUCEPICK.url },
  },
  {
    id: 'hdl-geonhee2', brand: 'haidilao', kind: 'celeb', name: '건희소스 2', by: '원어스 건희',
    flavor: '개운·매콤', spice: 2, tags: ['새콤', '매콤', '짭짤'], emoji: '🧅',
    items: [x('h-onion', 3, '국자'), x('h-scallion', 1), free('h-thai'), x('h-soy', 2), x('h-vinegar', 1, '스푼', '0.7~1스푼'), x('h-garlic', 0.5), x('h-oyster', 0.3), x('h-chilioil', 0.3), free('h-sesame')],
    tip: '양파를 듬뿍 넣어 개운하게 먹는 간장 베이스 버전.',
    source: SAUCEPICK,
  },
  {
    id: 'hdl-kwakbum', brand: 'haidilao', kind: 'celeb', name: '곽범소스', by: '곽범',
    flavor: '감칠·심플', spice: 2, tags: ['감칠맛', '매콤', '마늘듬뿍'], emoji: '🫙',
    items: [x('h-oyster', 1), x('h-chilioil', 3), x('h-garlic', 1), x('h-scallion', 1), x('h-sesame', 1)],
    tip: '굴소스 + 고추기름 조합만으로 끝나는 초간단 소스.',
    source: SAUCEPICK,
  },
  {
    id: 'hdl-youngji', brand: 'haidilao', kind: 'celeb', name: '영지소스', by: '이영지',
    flavor: '고소·매콤', spice: 3, tags: ['고소', '매콤', '달콤'], emoji: '🌶️',
    items: [x('h-peanut', 2), x('h-chili', 1.5), x('h-thai', 2), x('h-chilipowder', 2, '스푼'), x('h-scallion', 1.5), x('h-garlic', 1), x('h-sesameoil', 2, '바퀴'), x('h-soy', 1, '바퀴'), free('h-sesame', '적당히'), free('h-sugar', '적당히'), free('h-peanuts', '적당히')],
    source: SAUCEPICK,
  },
  {
    id: 'hdl-sundi', brand: 'haidilao', kind: 'celeb', name: '쑨디소스', by: '쑨디',
    flavor: '고소·칼칼', spice: 2, tags: ['고소', '감칠맛'], emoji: '🥜',
    items: [x('h-peanuts', 2), x('h-scallion', 1.5), x('h-beef', 0.5), x('h-hotpot', 0.5), x('h-garlic', 0.5), x('h-chili', 0.5), x('h-oyster', 0.5), x('h-peanut', 0.25)],
    source: SAUCEPICK,
  },
  {
    id: 'hdl-faker', brand: 'haidilao', kind: 'celeb', name: '페이커소스', by: '페이커',
    flavor: '짭짤·마늘', spice: 0, tags: ['짭짤', '마늘듬뿍', '순한맛'], emoji: '🧄',
    items: [x('h-soy', 4), x('h-garlic', 3), x('h-scallion', 1), x('h-peanut', 1), x('h-oyster', 1), x('h-mala', 1, '스푼', '선택'), free('h-thai', '선택 · 살짝')],
    tip: '기본은 순한맛. 마라시즈닝을 넣으면 맵기가 🌶🌶 정도로 올라가요.',
    source: SAUCEPICK,
  },
  {
    id: 'hdl-parkeunyoung', brand: 'haidilao', kind: 'celeb', name: '박은영소스', by: '박은영 셰프',
    flavor: '고소·상큼', spice: 0, tags: ['고소', '새콤', '마늘듬뿍', '순한맛'], emoji: '🍋',
    items: [x('h-sesameoil', 4), x('h-vinegar', 1), x('h-garlic', 2), pinch('h-salt')],
    source: { label: '밥은영 EP.07 · 소스픽', url: SAUCEPICK.url },
  },
  {
    id: 'hdl-renjun', brand: 'haidilao', kind: 'celeb', name: '런쥔소스', by: 'NCT 런쥔',
    flavor: '고소·감칠', spice: 0, tags: ['고소', '감칠맛', '순한맛'], emoji: '🥜',
    items: [x('h-peanut', 2), x('h-scallion', 0.5), x('h-sugar', 0.5, '스푼'), x('h-chive', 0.5), x('h-tofu', 0.5), free('h-cilantro', '선택')],
    source: SAUCEPICK,
  },
  {
    id: 'hdl-hanjin', brand: 'haidilao', kind: 'celeb', name: '한진소스', by: 'TWS 한진',
    flavor: '얼얼·매콤', spice: 3, tags: ['얼얼', '매콤', '감칠맛'], emoji: '🔥',
    items: [x('h-garlic', 1), x('h-thai', 1, '스푼', '원본은 청양고추'), x('h-mala', 1), x('h-sesameoil', 1), x('h-peanut', 1), x('h-oyster', 1), x('h-beef', 0.5), free('h-sesame', '조금'), free('h-sugar', '조금'), free('h-sichuan', '조금')],
    tip: '원본 레시피에는 완자소스 1스푼이 더 들어가요.',
    source: { label: 'TWS:CLUB EP.60 · 소스픽', url: SAUCEPICK.url },
  },
  {
    id: 'hdl-sehun-majang', brand: 'haidilao', kind: 'celeb', name: '세훈소스 ① 마장', by: '엑소 세훈',
    flavor: '고소·개운', spice: 2, tags: ['고소', '고수러버'], emoji: '🌿',
    items: [x('h-peanut', 3), x('h-scallion', 3), x('h-onion', 2), x('h-cilantro', 1), x('h-garlic', 0.5), x('h-chilioil', 1, '국자', '홍탕 고추기름')],
    source: { label: '밥은영 EP.07 · 소스픽', url: SAUCEPICK.url },
  },
  {
    id: 'hdl-sehun-soy', brand: 'haidilao', kind: 'celeb', name: '세훈소스 ② 간장', by: '엑소 세훈',
    flavor: '짭짤·개운', spice: 2, tags: ['짭짤', '마늘듬뿍', '고수러버'], emoji: '🌿',
    items: [x('h-soy', 3), x('h-scallion', 2), x('h-garlic', 3), x('h-onion', 3), x('h-cilantro', 2), free('h-thai', '살짝'), x('h-chilioil', 1, '스푼', '선택 · 홍탕 국물로 대체 가능')],
    source: { label: '밥은영 EP.07 · 소스픽', url: SAUCEPICK.url },
  },
  {
    id: 'hdl-tzuyang', brand: 'haidilao', kind: 'celeb', name: '쯔양소스', by: '쯔양',
    flavor: '감칠·복합', spice: 2, tags: ['감칠맛', '고소', '매콤'], emoji: '🍲',
    items: [x('h-peanut', 2), free('h-scallion'), x('h-oyster', 0.25), x('h-beef', 1), x('h-peanuts', 0.5), x('h-hotpot', 2), x('h-garlic', 0.5), free('h-chilioil', '조금 · 생략 가능'), x('h-mushroom', 0.5), free('h-thai', '조금')],
    tip: '원본 레시피에는 튀긴 대두를 취향껏 올려요.',
    source: SAUCEPICK,
  },
  {
    id: 'hdl-mark', brand: 'haidilao', kind: 'celeb', name: '마크소스', by: 'NCT 마크',
    flavor: '감칠·중독성', spice: 2, tags: ['감칠맛', '짭짤', '마늘듬뿍'], emoji: '🧄',
    items: [x('h-peanut', 2), x('h-garlic', 1.5), x('h-onion', 1.5), x('h-oyster', 1), x('h-thai', 1), x('h-soy', 2), free('h-beef', '조금'), free('h-scallion', '조금'), free('h-peanuts', '조금'), free('h-chilipowder', '조금')],
    source: { label: '채널십오야 · 소스픽', url: SAUCEPICK.url },
  },
  {
    id: 'hdl-yuqi', brand: 'haidilao', kind: 'celeb', name: '우기소스', by: '(여자)아이들 우기',
    flavor: '개운·상큼', spice: 1, tags: ['새콤', '고수러버', '고소'], emoji: '🍋',
    items: [x('h-peanut', 1.5), x('h-scallion', 1), x('h-cilantro', 1), x('h-garlic', 1.5), x('h-vinegar', 3), x('h-peanuts', 1)],
    tip: '식초를 과감하게 넣어 새콤하게 먹는 스타일.',
    source: SAUCEPICK,
  },
  {
    id: 'hdl-felix', brand: 'haidilao', kind: 'celeb', name: '필릭스소스', by: '스트레이 키즈 필릭스',
    flavor: '정통·매콤', spice: 3, tags: ['매콤', '얼얼', '고소'], emoji: '🌶️',
    items: [x('h-peanut', 1), x('h-garlic', 1), pinch('h-scallion', 2), x('h-mala', 1), x('h-onion', 1), x('h-hotpot', 1)],
    source: SAUCEPICK,
  },

  // 라이즈 멤버 6인 (소스픽 라이즈 소스 모음)
  {
    id: 'hdl-riize-sohee', brand: 'haidilao', kind: 'celeb', name: '소희소스', by: '라이즈 소희',
    flavor: '고소·심플', spice: 1, tags: ['고소', '감칠맛'], emoji: '🫙',
    items: [x('h-sesameoil', 3), x('h-garlic', 1), x('h-oyster', 1), free('h-scallion', '적당히'), free('h-beef', '조금'), free('h-chili', '조금')],
    tip: '참기름을 넉넉히 — 고소함이 확 올라와요. 재료 여섯 가지로 라이즈 중 가장 간단한 조합.',
    source: RIIZE('sohee'),
  },
  {
    id: 'hdl-riize-seongchan', brand: 'haidilao', kind: 'celeb', name: '성찬소스', by: '라이즈 성찬',
    flavor: '매콤달콤', spice: 1, tags: ['고소', '달콤'], emoji: '🥜',
    items: [x('h-peanut', 2), x('h-chili', 1), x('h-minced', 2), x('h-garlic', 1), x('h-peanuts', 1), free('h-scallion', '쪽파 많이 + 대파 0.5스푼')],
    tip: '마라가 매울수록 이 달콤소스가 빛나요.',
    source: RIIZE('seongchan'),
  },
  {
    id: 'hdl-riize-wonbin', brand: 'haidilao', kind: 'celeb', name: '원빈소스', by: '라이즈 원빈',
    flavor: '알싸·복합', spice: 2, tags: ['마늘듬뿍', '새콤', '매콤'], emoji: '🧄',
    items: [x('h-garlic', 2), x('h-sesameoil', 2), x('h-minced', 1), x('h-scallion', 1, '스푼', '쪽파'), x('h-chilioil', 1), x('h-vinegar', 1), x('h-hotpot', 0.5), free('h-onion', '소량'), free('h-thai', '소량'), free('h-chilipowder', '소량'), free('h-bean', '소량'), free('h-oyster', '소량')],
    tip: '다진마늘 2스푼과 참기름 2스푼이 뼈대. 이 둘만 정확히 넣으면 나머지는 눈대중으로 넣어도 맛이 잡혀요.',
    source: RIIZE('wonbin'),
  },
  {
    id: 'hdl-riize-shotaro', brand: 'haidilao', kind: 'celeb', name: '쇼타로소스', by: '라이즈 쇼타로',
    flavor: '고소·바삭', spice: 1, tags: ['고소'], emoji: '🫘',
    items: [x('h-peanut', 2), x('h-garlic', 1), x('h-minced', 0.5), free('h-oyster', '소량'), free('h-chilipowder', '소량'), free('h-scallion', '쪽파 듬뿍'), x('h-soybean', 0.5, '스푼', '맨 마지막에 올리기')],
    tip: '튀긴 대두는 미리 섞지 말고 맨 위에 올려야 눅지 않고 바삭하게 씹혀요.',
    source: RIIZE('shotaro'),
  },
  {
    id: 'hdl-riize-eunseok', brand: 'haidilao', kind: 'celeb', name: '은석소스', by: '라이즈 은석',
    flavor: '짭짤·달큰', spice: 0, tags: ['짭짤', '달콤', '순한맛'], emoji: '🍯',
    items: [x('h-soy', 3), x('h-sugar', 1, '스푼'), x('h-beef', 1), x('h-minced', 1), x('h-scallion', 1, '스푼', '쪽파'), x('h-garlic', 0.5), free('h-mushroom', '소량'), free('h-onion', '소량'), x('h-sesameoil', 0.5, '스푼', '마지막에 두르기')],
    tip: '설탕 1스푼이 핵심. 간장에 설탕을 먼저 녹이세요. 고추 계열이 하나도 없어 아이와 함께 먹기 좋아요.',
    source: RIIZE('eunseok'),
  },
  {
    id: 'hdl-riize-anton', brand: 'haidilao', kind: 'celeb', name: '앤톤소스', by: '라이즈 앤톤',
    flavor: '개운·상큼', spice: 1, tags: ['새콤', '고수러버'], emoji: '🌿',
    items: [x('h-vinegar', 2), x('h-peanut', 0.5), x('h-peanuts', 0.5), x('h-garlic', 1), x('h-scallion', 1, '스푼', '쪽파'), x('h-minced', 1), x('h-cilantro', 1), x('h-hotpot', 0.5), x('h-chilioil', 0.5)],
    tip: '고수를 못 먹으면 쪽파를 1스푼 더 넣어 양을 채우세요. 식초 쪽에 가까운 가벼운 소스예요.',
    source: RIIZE('anton'),
  },

  // ───────── 용가훠궈 ─────────
  {
    id: 'yg-special-sesame', brand: 'yongga', kind: 'official', name: '특제참깨소스', by: '용가 공식',
    flavor: '매콤달콤', spice: 2, tags: ['고소', '달콤', '매콤', '고수러버'], emoji: '⭐',
    items: [x('y-sesame-sauce', 2), x('y-scallion', 1), x('y-tofu', 0.5), x('y-thai', 0.5), x('y-chilioil', 1), x('y-cilantro', 1), x('y-garlic', 1), x('y-chive', 0.5), x('y-oyster', 0.5), x('y-peanutpowder', 0.5), x('y-sesame', 0.5)],
    soups: ['모든 탕', '마라홍탕', '사골탕'], tip: '땅콩가루를 더할수록 식감이 좋아져요.',
    taste: { numbing: '약간 얼얼', sweetSalty: '달콤짭짤 감칠', aroma: '고소함', texture: '꾸덕함', cilantro: true },
    source: YONGGA('719aea8e-9d73-46a8-bdb7-dd1ca7d65fee'),
  },
  {
    id: 'yg-garlic', brand: 'yongga', kind: 'official', name: '마늘소스', by: '용가 공식',
    flavor: '마늘·참기름', spice: 3, tags: ['마늘듬뿍', '고소', '매콤', '고수러버'], emoji: '🧄',
    items: [x('y-sesameoil', 2), x('y-garlic', 1), x('y-oyster', 0.5), x('y-peanutpowder', 0.5), x('y-thai', 0.5), x('y-sesame', 0.5), x('y-scallion', 0.5), x('y-cilantro', 0.5), x('y-vinegar', 0.5)],
    soups: ['모든 탕', '마라홍탕', '청고추탕'], tip: '매운 게 부담되면 태국고추를 줄이세요.',
    taste: { numbing: '약간 얼얼', sweetSalty: '짭짤 감칠', aroma: '고소함', texture: '꾸덕함', cilantro: true },
    source: YONGGA('c60fdd90-94c5-467c-ba8e-8c678da751f2'),
  },
  {
    id: 'yg-original-dry', brand: 'yongga', kind: 'official', name: '오리지널 건소스', by: '용가 공식',
    flavor: '깔끔·드라이', spice: 2, tags: ['고소', '매콤'], emoji: '🥜',
    items: [x('y-chilipowder', 1), x('y-peanutpowder', 1), x('y-sesame', 0.5), x('y-scallion', 0.5)],
    soups: ['모든 탕', '마라홍탕'], tip: '참깨 베이스가 질릴 때, 가루로만 듬뿍 찍어 먹는 건소스.',
    taste: { numbing: '얼얼하지 않음', sweetSalty: '감칠맛', aroma: '고소함', texture: '드라이', cilantro: false },
    source: YONGGA('73665279-d073-4154-9c31-17d7966ee220'),
  },
  {
    id: 'yg-lowcal', brand: 'yongga', kind: 'official', name: '저칼로리 소스', by: '용가 공식',
    flavor: '매콤새콤', spice: 3, tags: ['새콤', '매콤', '고수러버'], emoji: '🥗',
    items: [x('y-balsamic', 2), x('y-thai', 1), x('y-oyster', 0.5), x('y-scallion', 0.5), x('y-cilantro', 0.5)],
    soups: ['모든 탕', '사골탕', '버섯탕'], tip: '매운 게 부담되면 태국고추는 1/4스푼만 넣으세요.',
    taste: { numbing: '얼얼하지 않음', sweetSalty: '짭짤 감칠 · 새콤', aroma: '알싸·향긋', texture: '부드러움', cilantro: true },
    source: YONGGA('7db33fd6-933d-42a2-a0cf-28d97a9934d9'),
  },
  {
    id: 'yg-youngji', brand: 'yongga', kind: 'celeb', name: '영지소스', by: '이영지',
    flavor: '고소·매콤', spice: 3, tags: ['고소', '매콤', '달콤'], emoji: '🌶️',
    items: [x('y-sesame-sauce', 2), x('y-chili', 1.5), x('y-thai', 0.5), x('y-garlic', 1), x('y-scallion', 1.5), x('y-chilipowder', 1.5), x('y-sesameoil', 1), x('y-seasoy', 1), x('y-sugar', 0.5), x('y-peanutpowder', 1), x('y-sesame', 0.5)],
    soups: ['모든 탕'], tip: '매운 게 부담되면 태국고추를 줄이세요.',
    taste: { numbing: '약간 얼얼', sweetSalty: '달콤짭짤 감칠', aroma: '고소함', texture: '꾸덕함', cilantro: false },
    source: YONGGA('4922160e-d7c6-446f-a775-8105565dc3d3'),
  },
  {
    id: 'yg-anyujin', brand: 'yongga', kind: 'celeb', name: '안유진소스', by: '아이브 안유진',
    flavor: '감칠·개운', spice: 0, tags: ['감칠맛', '새콤', '짭짤', '순한맛'], emoji: '🫙',
    items: [x('y-seasoy', 2), x('y-sugar', 0.5), x('y-scallion', 1), x('y-garlic', 1), x('y-chilioil', 0.5), x('y-blackvinegar', 1), x('y-sesameoil', 0.5)],
    soups: ['모든 탕', '마라홍탕', '토마토탕'], tip: '느끼하지 않은 소스를 찾을 때 좋아요.',
    taste: { numbing: '얼얼하지 않음', sweetSalty: '달콤짭짤 감칠', texture: '부드러움', cilantro: false },
    source: YONGGA('7fc5d8e6-a05c-4ffc-8200-10c725d735ef'),
  },
  {
    id: 'yg-geonhee', brand: 'yongga', kind: 'celeb', name: '건희소스', by: '원어스 건희',
    flavor: '고소·칼칼', spice: 2, tags: ['고소', '달콤', '매콤'], emoji: '🥜',
    items: [x('y-sesame-sauce', 1), x('y-chili', 2.5), x('y-beef', 0.5), x('y-garlic', 0.5), x('y-scallion', 0.5), x('y-chilipowder', 0.5), x('y-sugar', 0.5), x('y-peanutpowder', 1), x('y-sesame', 0.5)],
    soups: ['모든 탕'], tip: '훠궈 입문자에게 추천하는 달콤한 소스.',
    taste: { numbing: '얼얼하지 않음', sweetSalty: '달콤', cilantro: false },
    source: YONGGA('a037bc48-6ef0-4066-bd09-386bd1b249ad'),
  },
  {
    id: 'yg-tzuyang', brand: 'yongga', kind: 'celeb', name: '쯔양소스', by: '쯔양',
    flavor: '감칠·묵직', spice: 2, tags: ['감칠맛', '고소', '매콤'], emoji: '🍲',
    items: [x('y-sesame-sauce', 2), x('y-douchi', 2), x('y-beef', 1), x('y-scallion', 1), x('y-oyster', 0.3), x('y-sugar', 0.3), x('y-peanutpowder', 0.5), x('y-garlic', 0.5), x('y-mushroom', 0.5), x('y-pickledchili', 0.2), free('y-chilioil')],
    soups: ['모든 탕'], tip: '재료 11가지가 들어가는 복합적인 맛. 땅콩가루를 더하면 식감이 좋아져요.',
    taste: { numbing: '약간 얼얼', sweetSalty: '짭짤 감칠', aroma: '알싸', texture: '꾸덕함', cilantro: false },
    source: YONGGA('2de09e18-7162-4fbc-9aaf-84148d1a6350'),
  },
  {
    id: 'yg-mark', brand: 'yongga', kind: 'celeb', name: '마크소스', by: 'NCT 마크',
    flavor: '감칠·매콤', spice: 3, tags: ['감칠맛', '매콤', '마늘듬뿍'], emoji: '🧄',
    items: [x('y-sesame-sauce', 2), x('y-seasoy', 2), x('y-garlic', 1.5), x('y-oyster', 1), x('y-thai', 1), x('y-beef', 0.5), pinch('y-scallion'), pinch('y-peanutpowder'), pinch('y-chilipowder')],
    soups: ['모든 탕', '마라홍탕', '토마토탕'], tip: '매운 게 부담되면 태국고추를 줄이세요.',
    taste: { numbing: '약간 얼얼', sweetSalty: '짭짤 감칠', cilantro: false },
    source: YONGGA('4af1215c-2a04-498b-be7c-f7649ef0a02e'),
  },
  {
    id: 'yg-youngk', brand: 'yongga', kind: 'celeb', name: '영케이소스', by: '데이식스 영케이',
    flavor: '고소·얼얼', spice: 2, tags: ['고소', '얼얼', '감칠맛'], emoji: '🎸',
    items: [x('y-sesame-sauce', 1), x('y-peanutpowder', 1), x('y-chilipowder', 0.5), x('y-garlic', 1), x('y-oyster', 0.5), x('y-beef', 1), x('y-douchi', 0.5), x('y-mayu', 0.5)],
    soups: ['모든 탕', '마라홍탕', '사골탕'], tip: '진한 마라향을 원하면 칠리두시소스와 마유를 더하세요.',
    taste: { numbing: '약간 얼얼', sweetSalty: '짭짤 감칠', aroma: '알싸', cilantro: false },
    source: YONGGA('634bebc2-368b-4084-8c37-6ee3c0441f1b'),
  },
  {
    id: 'yg-yeonjun', brand: 'yongga', kind: 'celeb', name: '연준소스', by: 'TXT 연준',
    flavor: '감칠·달콤', spice: 2, tags: ['감칠맛', '달콤', '매콤'], emoji: '✨',
    items: [x('y-sesame-sauce', 1), x('y-garlic', 1), x('y-seasoy', 1), x('y-oyster', 1), x('y-douchi', 1), x('y-chili', 1), x('y-chilioil', 1), x('y-scallion', 0.5), x('y-sesameoil', 0.5)],
    soups: ['모든 탕', '마라홍탕'], tip: '거의 모든 재료를 1스푼씩 — 외우기 쉬운 소스. 고기를 듬뿍 찍어 드세요.',
    taste: { numbing: '약간 얼얼', sweetSalty: '달콤짭짤', aroma: '알싸', cilantro: false },
    source: YONGGA('5371ff71-283f-422b-b07b-45d8d603251f'),
  },
  {
    id: 'yg-wonyoung', brand: 'yongga', kind: 'celeb', name: '장원영소스', by: '아이브 장원영',
    flavor: '고소·담백', spice: 0, tags: ['고소', '순한맛', '고수러버'], emoji: '🤍',
    items: [x('y-sesame-sauce', 1), x('y-peanutpowder', 1), x('y-mushroom', 0.5), x('y-chilipowder', 0.5), x('y-sesame', 0.5), x('y-cilantro', 0.5)],
    soups: ['모든 탕', '마라홍탕'], tip: '땅콩버터처럼 꾸덕해서 고기 말고 다른 재료와도 잘 어울려요.',
    taste: { numbing: '얼얼하지 않음', sweetSalty: '달콤 감칠', texture: '꾸덕함', cilantro: true },
    source: YONGGA('2492b11b-3dc2-4109-9b28-983810d87ab7'),
  },
  {
    id: 'yg-felix', brand: 'yongga', kind: 'celeb', name: '필릭스소스', by: '스트레이 키즈 필릭스',
    flavor: '고소·깔끔', spice: 2, tags: ['고소', '마늘듬뿍', '감칠맛'], emoji: '🌟',
    items: [x('y-sesame-sauce', 1), x('y-garlic', 1), pinch('y-scallion', 2), pinch('y-chilipowder'), pinch('y-douchi')],
    soups: ['모든 탕', '마라홍탕', '사골탕'], tip: '진한 마라향을 원하면 칠리두시소스와 마유를 더하세요.',
    taste: { numbing: '약간 얼얼', sweetSalty: '짭짤 감칠', aroma: '알싸', cilantro: false },
    source: YONGGA('956712e9-abe1-4fc2-bc80-f7355400bd20'),
  },
  {
    id: 'yg-sohee', brand: 'yongga', kind: 'celeb', name: '소희소스', by: '라이즈 소희',
    flavor: '고소·짭짤', spice: 0, tags: ['고소', '짭짤', '마늘듬뿍', '순한맛'], emoji: '🌸',
    items: [x('y-sesameoil', 3), x('y-garlic', 1), x('y-oyster', 1), x('y-beef', 0.5), x('y-chili', 0.5, '스푼', '0~0.5스푼 추천'), x('y-scallion', 1)],
    soups: ['사골탕', '버섯탕'], tip: '참기름 베이스라 맑은 탕과 잘 맞아요. 스위트칠리소스는 조금만.',
    taste: { numbing: '얼얼하지 않음', sweetSalty: '짭짤 감칠', aroma: '고소함', cilantro: false },
    source: YONGGA('738f6d9e-61f4-4647-b9b1-8c4c4d9a2c5a'),
  },
]

export const RECIPE_MAP = new Map(RECIPES.map((r) => [r.id, r]))
