import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Checklist from '../components/Checklist'
import MySauceHead from '../components/MySauceHead'
import { useToast } from '../components/Toast'
import { shareLink, shareUrl } from '../lib/share'
import { deleteMySauce, useMySauces } from '../lib/storage'
import { BackLink } from './RecipeDetail'
import NotFound from './NotFound'

export default function MySauceDetail() {
  const { id = '' } = useParams()
  const s = useMySauces().find((x) => x.id === id)
  const nav = useNavigate()
  const toast = useToast()
  const [confirmDelete, setConfirmDelete] = useState(false)
  if (!s) return <NotFound />

  const onShare = async () => {
    const res = await shareLink(shareUrl(s), `${s.name} · 나만의 훠궈 소스`)
    if (res === 'copied') toast('공유 링크를 복사했어요')
    else if (res === 'failed') toast('링크를 복사하지 못했어요')
  }

  return (
    <div>
      <BackLink />
      <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <MySauceHead {...s} label="MY">
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button type="button" onClick={onShare} className="rounded-2xl bg-chili px-4 py-3 text-sm font-bold text-white">
              링크로 공유
            </button>
            <Link to={`/my/${s.id}/edit`} className="rounded-2xl border border-line px-4 py-3 text-center text-sm font-bold">
              수정
            </Link>
          </div>
          {confirmDelete ? (
            <div className="mt-3 rounded-2xl bg-chili-soft p-3 text-sm">
              <p className="font-semibold text-chili">이 소스를 삭제할까요? 되돌릴 수 없어요.</p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    deleteMySauce(s.id)
                    toast('삭제했어요')
                    nav('/my', { replace: true })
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
          )}
        </MySauceHead>

        <Checklist key={s.id + s.updatedAt} items={s.items} />
      </div>
    </div>
  )
}
