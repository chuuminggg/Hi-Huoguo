# Hi! 훠궈 — 훠궈 소스 도감

하이디라오 · 용가훠궈 유명 소스 레시피를 체크리스트로 따라 만들고, 소스바 재료로 나만의 소스를 만들어 저장하는 PWA.

- 카테고리: 전체 / 하이디라오 / 용가훠궈 / 내 소스, 이름·재료 검색, 해시태그 필터
- 유명 소스 상세: 담으면서 체크하는 리스트 + 진행률, "이 소스로 내 소스 만들기"
- 나만의 소스: 브랜드 선택 → 소스바 재료 체크 + 0.5스푼 단위 양 조절 → 이름 · 해시태그(기본 키워드 + 직접 입력, 최대 5개) · 맵기(자동 계산/직접) · 한 줄 꿀팁
- 저장은 브라우저 localStorage (로그인 없음). URL 링크로 공유 → 받은 사람이 "내 소스로 저장"
- 반응형(모바일 하단 탭 / PC 상단 내비 + 2단 레이아웃), 다크모드, 설치·오프라인 지원

## 개발

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
npm run icons    # public/logo.svg → PWA 아이콘 재생성
```

## 데이터

- `src/data/ingredients.ts` — 브랜드별 소스바 재료 (그룹, 기본 단위, 맵기 가중치)
- `src/data/recipes.ts` — 유명 소스 레시피. 출처: [소스픽](https://saucepick.com/), [용가 공식 소스 레시피](https://sauce.yonggakorea.com/)

하이디라오·용가훠궈와 무관한 개인 프로젝트입니다. 매장·시기에 따라 소스바 재료가 다를 수 있어요.

## 배포

Vercel에서 이 저장소를 Import (Framework: Vite). `vercel.json`이 SPA 라우팅을 처리합니다.
