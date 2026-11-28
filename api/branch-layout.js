// 용가훠궈 지점별 소스바 배치 API (Vercel Function)
//
// GET /api/branch-layout?branch=<id>&items=<categoryId,categoryId,...>
//   → { branch, layouts: [{ locationId, locationName, maxDishCols, dishSlots, bottleSlots, missing }] }
//   items를 주면 각 소스바에 없는 재료(categoryId)를 missing으로 알려준다.
//   등록되지 않은 지점이면 layouts가 빈 배열.

import LAYOUTS from './_data/yongga-branch-layouts.js'

const BRANCH_RE = /^[a-z0-9-]{1,40}$/
const CAT_RE = /^[a-z0-9-]{1,40}$/

const json = (status, data, cache = 'no-store') =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } })

export async function GET(req) {
  const q = new URL(req.url).searchParams
  const branch = q.get('branch') || ''
  if (!BRANCH_RE.test(branch)) return json(400, { error: 'bad_branch' })
  const items = (q.get('items') || '')
    .split(',')
    .filter((c) => CAT_RE.test(c))
    .slice(0, 40)

  const bars = LAYOUTS[branch] || []
  const layouts = bars.map((bar) => {
    const have = new Set([...bar.dishSlots, ...bar.bottleSlots].flatMap((s) => [s.categoryId, s.sauceId]))
    return { ...bar, missing: items.filter((c) => !have.has(c)) }
  })
  return json(200, { branch, layouts }, 'public, max-age=300, s-maxage=86400')
}
