import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BrandBadge } from '../components/Bits'
import TipBody from '../components/TipBody'
import { useToast } from '../components/Toast'
import { BRANDS } from '../data/ingredients'
import { shareLink } from '../lib/share'
import { deleteTip, useTips } from '../lib/tips'
import { SOUPS_BY_BRAND, TIP_CATEGORIES } from '../types'
import { BackLink } from './RecipeDetail'
import NotFound from './NotFound'
import { tipDate } from './TipBoard'

export default function TipDetail() {
  const { id = '' } = useParams()
  const t = useTips().find((x) => x.id === id)
  const nav = useNavigate()
  const toast = useToast()
  const [confirmDelete, setConfirmDelete] = useState(false)
  if (!t) return <NotFound message="찾는 글이 없어요" />

  const c = TIP_CATEGORIES[t.category]
  const onShare = async () => {
    const res = await shareLink(location.href, `${t.title} · Hi! 훠궈 꿀팁`)
    if (res === 'copied') toast('링크를 복사했어요')
    else if (res === 'failed') toast('링크를 복사하지 못했어요')
  }

  return (
    <div className="mx-auto max-w-2xl">
      <BackLink />
      <article className="mt-3 rounded-3xl border border-line bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className={`rounded-full px-2.5 py-1 font-bold ${t.pinned ? 'bg-chili-soft text-chili' : 'bg-broth-soft text-broth'}`}>
            {c.emoji} {c.label}
          </span>
          {t.brand && <BrandBadge brand={t.brand} small />}
        </div>
        <h1 className="mt-2 text-2xl leading-snug font-extrabold">{t.title}</h1>
        <p className="mt-1 text-sm text-muted">
          {t.official ? 'Hi! 훠궈' : '내 글'} · {tipDate(t.createdAt)}
          {t.updatedAt > t.createdAt + 1000 && ' (수정됨)'}
        </p>
        <hr className="my-5 border-line" />
        <TipBody body={t.body} />

        {t.category === 'notice' && t.brand && (
          <div className="mt-6 rounded-2xl bg-surface-2 p-4">
            <p className="text-sm font-bold">🍲 {BRANDS[t.brand].name} 탕별 추천 소스 보기</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SOUPS_BY_BRAND[t.brand].map((s) => (
                <Link
                  key={s}
                  to={`/?cat=${t.brand}&soup=${encodeURIComponent(s)}`}
                  className="rounded-full border border-broth/40 bg-surface px-3 py-1 text-sm font-semibold text-broth hover:border-broth"
                >
                  {s}
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>

      <div className="mt-3">
        {t.official ? (
          <button type="button" onClick={onShare} className="w-full rounded-2xl bg-chili px-4 py-3 text-sm font-bold text-white">
            링크로 공유
          </button>
        ) : (
          <Link to={`/tips/${t.id}/edit`} className="block rounded-2xl bg-chili px-4 py-3 text-center text-sm font-bold text-white">
            수정
          </Link>
        )}
      </div>
      {!t.official &&
        (confirmDelete ? (
          <div className="mt-3 rounded-2xl bg-chili-soft p-3 text-sm">
            <p className="font-semibold text-chili">이 글을 삭제할까요? 되돌릴 수 없어요.</p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  deleteTip(t.id)
                  toast('삭제했어요')
                  nav('/tips', { replace: true })
                }}
                className="rounded-full bg-chili px-4 py-1.5 font-bold text-white"
              >
                삭제
              </button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-full border border-line bg-surface px-4 py-1.5 font-bold">
                취소
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmDelete(true)} className="mt-3 w-full py-2 text-sm font-semibold text-muted hover:text-chili">
            삭제하기
          </button>
        ))}
    </div>
  )
}
