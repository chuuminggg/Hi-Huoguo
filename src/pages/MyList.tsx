import { Link } from 'react-router-dom'
import SauceCard from '../components/SauceCard'
import { favoriteCards, myCard } from '../lib/cards'
import { useFavorites } from '../lib/favorites'
import { useMySauces } from '../lib/storage'

const GRID = 'mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'

export default function MyList() {
  const mine = [...useMySauces()].sort((a, b) => b.updatedAt - a.updatedAt)
  const favs = favoriteCards(useFavorites())
  const empty = !mine.length && !favs.length

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">내 소스</h1>
          <p className="text-sm text-muted">이 기기의 브라우저에 저장돼요. 다른 기기로 옮기려면 링크로 공유하세요.</p>
        </div>
        <Link to="/my/new" className="shrink-0 rounded-full bg-chili px-4 py-2.5 text-sm font-bold text-white">
          + 만들기
        </Link>
      </div>

      {empty ? (
        <div className="mt-6 rounded-3xl border border-dashed border-line px-6 py-14 text-center">
          <p className="text-4xl">🥣</p>
          <p className="mt-3 font-bold">아직 저장한 소스가 없어요</p>
          <p className="mt-1 text-sm text-muted">
            소스 도감에서 ☆를 눌러 즐겨찾기하거나, 소스바 재료를 체크해 나만의 소스를 만들어보세요.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link to="/my/new" className="rounded-full bg-chili px-5 py-2.5 text-sm font-bold text-white">
              처음부터 만들기
            </Link>
            <Link to="/" className="rounded-full border border-line px-5 py-2.5 text-sm font-bold">
              유명 소스 둘러보기
            </Link>
          </div>
        </div>
      ) : (
        <>
          <section className="mt-6">
            <h2 className="text-lg font-bold">
              ⭐ 즐겨찾기 <span className="text-sm font-medium text-muted">{favs.length}</span>
            </h2>
            {favs.length ? (
              <div className={GRID}>
                {favs.map((c) => (
                  <SauceCard key={c.key} c={c} />
                ))}
              </div>
            ) : (
              <p className="mt-2 rounded-2xl bg-surface-2 px-4 py-3 text-sm text-muted">
                소스 도감 카드나 레시피 페이지의 ☆를 누르면 여기에 모여요.{' '}
                <Link to="/" className="font-bold text-chili underline">
                  둘러보기
                </Link>
              </p>
            )}
          </section>

          <section className="mt-8">
            <h2 className="text-lg font-bold">
              🥣 내가 만든 소스 <span className="text-sm font-medium text-muted">{mine.length}</span>
            </h2>
            {mine.length ? (
              <div className={GRID}>
                {mine.map((s) => (
                  <SauceCard key={s.id} c={myCard(s)} />
                ))}
              </div>
            ) : (
              <p className="mt-2 rounded-2xl bg-surface-2 px-4 py-3 text-sm text-muted">
                소스바 재료를 체크해서 나만의 소스를 만들어보세요.{' '}
                <Link to="/my/new" className="font-bold text-chili underline">
                  만들기
                </Link>
              </p>
            )}
          </section>
        </>
      )}
    </div>
  )
}
