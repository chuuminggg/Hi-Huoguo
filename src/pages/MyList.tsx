import { Link } from 'react-router-dom'
import SauceCard from '../components/SauceCard'
import { myCard } from '../lib/cards'
import { useMySauces } from '../lib/storage'

export default function MyList() {
  const mine = [...useMySauces()].sort((a, b) => b.updatedAt - a.updatedAt)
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

      {mine.length ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {mine.map((s) => (
            <SauceCard key={s.id} c={myCard(s)} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-3xl border border-dashed border-line px-6 py-14 text-center">
          <p className="text-4xl">🥣</p>
          <p className="mt-3 font-bold">아직 저장한 소스가 없어요</p>
          <p className="mt-1 text-sm text-muted">소스바 재료를 체크하거나, 유명 소스에서 시작해 내 입맛대로 바꿔보세요.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link to="/my/new" className="rounded-full bg-chili px-5 py-2.5 text-sm font-bold text-white">
              처음부터 만들기
            </Link>
            <Link to="/" className="rounded-full border border-line px-5 py-2.5 text-sm font-bold">
              유명 소스 둘러보기
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
