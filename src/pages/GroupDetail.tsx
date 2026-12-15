import { Link } from 'react-router-dom'
import { BrandBadge, SpiceBadge, Thumb } from '../components/Bits'
import FavButton from '../components/FavButton'
import { useToast } from '../components/Toast'
import { DETAILS } from '../data/details'
import { INGREDIENT_MAP } from '../data/ingredients'
import { RECIPE_MAP } from '../data/recipes'
import { formatItem } from '../lib/format'
import { shareLink } from '../lib/share'
import type { Recipe, SauceGroup } from '../types'
import { BackLink } from './RecipeDetail'

/** 묶음 페이지: 멤버 카드 + (선택) 비교 표 + 공통점·고르는 법 */
export default function GroupDetail({ g }: { g: SauceGroup }) {
  const toast = useToast()
  const members = g.members.flatMap((m) => {
    const r = RECIPE_MAP.get(m.id)
    return r ? [{ ...m, r }] : []
  })

  const onShare = async () => {
    const res = await shareLink(location.href, `${g.name} · Hi! 훠궈`)
    if (res === 'copied') toast('링크를 복사했어요')
    else if (res === 'failed') toast('링크를 복사하지 못했어요')
  }

  return (
    <div>
      <BackLink />
      <section className="mt-3 rounded-2xl border border-line bg-surface p-5">
        <div className="flex items-start gap-4">
          <Thumb brand={g.brand} emoji={g.emoji} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-1.5">
              <BrandBadge brand={g.brand} />
              <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-bold text-muted">셀럽 레시피 모음</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold">{g.name}</h1>
            <p className="text-sm text-muted">{g.by}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row">
            <FavButton id={g.id} name={g.name} variant="full" />
            <button type="button" onClick={onShare} className="rounded-2xl border border-line px-4 py-3 text-sm font-bold">
              공유
            </button>
          </div>
        </div>
        <div className="mt-4 space-y-2 text-sm leading-relaxed">
          {g.intro.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      <h2 className="mt-6 text-lg font-bold">멤버별 소스 {members.length}종</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {members.map(({ id, r, feature }) => (
          <MemberCard key={id} r={r} feature={g.compare ? DETAILS[id]?.summary : feature} />
        ))}
      </div>

      {g.compare && (
        <section className="mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <h2 className="text-lg font-bold">한눈에 비교</h2>
          <div className="-mx-4 mt-3 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-xs text-muted">
                <tr className="border-b border-line">
                  <th className="py-2 pr-3 font-bold">소스</th>
                  <th className="py-2 pr-3 font-bold">맵기</th>
                  <th className="py-2 pr-3 font-bold">베이스</th>
                  <th className="py-2 pr-3 font-bold">재료</th>
                  <th className="py-2 font-bold">특징</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {members.map(({ id, r, base, feature }) => (
                  <tr key={id}>
                    <td className="py-2.5 pr-3 font-bold whitespace-nowrap">
                      <Link to={`/sauce/${id}`} className="hover:text-chili">
                        {r.name}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <SpiceBadge level={r.spice} />
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">{base}</td>
                    <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">{r.items.length}가지</td>
                    <td className="py-2.5 text-muted">{feature}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {g.points && (
        <section className="mt-4 rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <h2 className="text-lg font-bold">{g.pointsTitle}</h2>
          <ul className="mt-3 grid gap-2">
            {g.points.map((p) => (
              <li key={p} className="flex gap-2 text-sm leading-relaxed">
                <span className="text-chili">•</span>
                {p}
              </li>
            ))}
          </ul>
          {g.outro && <p className="mt-3 border-l-2 border-broth pl-3 text-sm leading-relaxed text-ink/85">{g.outro}</p>}
        </section>
      )}
    </div>
  )
}

function MemberCard({ r, feature }: { r: Recipe; feature?: string }) {
  const list = r.items.map((it) => `${INGREDIENT_MAP.get(it.id)?.name ?? it.id} ${formatItem(it)}`).join(' · ')
  return (
    <Link
      to={`/sauce/${r.id}`}
      className="group flex flex-col rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:border-chili/40 hover:shadow-lg hover:shadow-chili/5"
    >
      <div className="flex items-center gap-3">
        <Thumb brand={r.brand} emoji={r.emoji} />
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold group-hover:text-chili">{r.name}</h3>
          <p className="truncate text-xs text-muted">{r.flavor}</p>
          <SpiceBadge level={r.spice} />
        </div>
      </div>
      {feature && <p className="mt-3 text-sm font-medium">{feature}</p>}
      <p className="mt-2 text-xs leading-relaxed text-muted">{list}</p>
      <span className="mt-3 text-sm font-bold text-chili">전체 레시피와 만드는 순서 보기 →</span>
    </Link>
  )
}
