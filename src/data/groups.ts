import type { SauceGroup } from '../types'

/** 여러 레시피를 한 페이지에서 비교하는 묶음. URL은 /sauce/:id 로 레시피와 같은 경로를 쓴다. */
export const GROUPS: SauceGroup[] = [
  {
    id: 'riize',
    brand: 'haidilao',
    name: '라이즈 소스 6종',
    by: '라이즈 멤버 6인',
    emoji: '🎤',
    summary: '같은 소스바, 여섯 가지 베이스 — 멤버별로 비교',
    tags: ['고소', '새콤', '순한맛'],
    intro: [
      '라이즈 멤버 여섯 명이 각자 공개한 하이디라오 소스 조합이에요. 같은 소스바에서 만들었는데 베이스가 참깨·참기름·간장·식초로 전부 갈려요.',
      '소스바 앞에서는 아래 카드의 재료만 보고 담으면 되고, 재료별 역할과 만드는 순서는 멤버 페이지에 정리해 뒀어요.',
    ],
    members: [
      { id: 'hdl-riize-sohee', base: '참기름', feature: '참기름 3스푼, 재료 여섯 가지로 간단' },
      { id: 'hdl-riize-seongchan', base: '참깨', feature: '매운 국물을 달달하게 잡아 줌' },
      { id: 'hdl-riize-wonbin', base: '참기름', feature: '재료 열두 가지, 여섯 명 중 최다' },
      { id: 'hdl-riize-shotaro', base: '참깨', feature: '튀긴 대두로 바삭한 식감' },
      { id: 'hdl-riize-eunseok', base: '간장', feature: '여섯 명 중 유일하게 안 매움' },
      { id: 'hdl-riize-anton', base: '중국식초', feature: '여섯 명 중 유일하게 고수' },
    ],
    compare: true,
    pointsTitle: '여섯 명의 공통점과 차이',
    points: [
      '다진마늘은 여섯 명 모두 넣어요. 양만 0.5~2스푼으로 다를 뿐이라, 뭘 담을지 모르겠으면 마늘부터 시작하면 돼요.',
      '파(쪽파·대파)도 전원이 넣어요. 되직한 소스든 묽은 소스든 아삭한 부분은 다들 챙겼어요.',
      '다진 고기는 소희를 뺀 다섯 명이 넣어요.',
      '참깨·땅콩 계열은 성찬·쇼타로·앤톤 셋만 써요. 라이즈 조합이 생각보다 가벼운 이유예요.',
      '고수는 앤톤만, 안 매운 조합은 은석만. 이 둘이 성격이 가장 뚜렷해요.',
    ],
    outro: '맵기가 걱정되면 은석소스부터, 소스바가 처음이면 재료가 적은 소희소스나 쇼타로소스부터 해 보세요.',
  },
  {
    id: 'sehun',
    brand: 'haidilao',
    name: '세훈소스 2종',
    by: '엑소 세훈',
    emoji: '🌿',
    summary: '고소한 마장 vs 개운한 간장, 정반대 두 가지',
    tags: ['고소', '짭짤', '고수러버'],
    intro: [
      '세훈이 공개한 조합은 한 가지가 아니라 두 가지예요. 하나는 참깨·땅콩을 간 마장 소스로 고소하고 되직하게, 다른 하나는 간장 베이스로 기름기 없이 개운하게 갑니다.',
      '같은 사람의 소스인데 성격이 정반대라 둘 다 만들어 번갈아 찍어 먹는 걸 추천해요.',
    ],
    members: [
      { id: 'hdl-sehun-majang', feature: '고소하고 되직하게 — 고기에 두껍게 붙어서 한 점만 먹어도 든든해요.' },
      { id: 'hdl-sehun-soy', feature: '기름 없이 개운하게 — 마늘과 양파가 많아서 끝까지 깔끔해요.' },
    ],
    pointsTitle: '둘 중 뭘 만들까요?',
    points: [
      '고소하고 되직한 게 좋다면 ① 마장 소스',
      '기름진 게 부담된다면 ② 간장 소스',
      '둘 다 — 소스 그릇을 두 개 받아 번갈아 찍어 보세요.',
    ],
  },
]

export const GROUP_MAP = new Map(GROUPS.map((g) => [g.id, g]))

/** 레시피 id → 속한 묶음 */
export const GROUP_OF = new Map(GROUPS.flatMap((g) => g.members.map((m) => [m.id, g] as const)))
