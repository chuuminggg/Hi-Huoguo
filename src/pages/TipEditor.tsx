import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import TipBody from '../components/TipBody'
import { useToast } from '../components/Toast'
import { BRANDS } from '../data/ingredients'
import { getTip, newTipId, saveTip } from '../lib/tips'
import { TIP_CATEGORIES, type Brand, type TipCategory, type TipPost } from '../types'
import { BackLink } from './RecipeDetail'
import NotFound from './NotFound'

const MAX_TITLE = 40
const MAX_BODY = 3000
const WRITABLE = (Object.keys(TIP_CATEGORIES) as TipCategory[]).filter((c) => c !== 'notice')

interface Draft {
  id?: string
  category: TipCategory
  brand?: Brand
  title: string
  body: string
  createdAt?: number
}

function initialDraft(editId?: string): Draft | null {
  if (!editId) return { category: 'broth', title: '', body: '' }
  const t = getTip(editId)
  return t && !t.official ? { ...t } : null
}

export default function TipEditor() {
  const { id } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const [draft, setDraft] = useState<Draft | null>(() => initialDraft(id))
  const [tried, setTried] = useState(false)
  const [preview, setPreview] = useState(false)
  if (!draft) return <NotFound message="수정할 글을 찾을 수 없어요" />

  const d = draft
  const patch = (p: Partial<Draft>) => setDraft({ ...d, ...p })
  const errors = {
    title: !d.title.trim() ? '제목을 입력해주세요' : '',
    body: !d.body.trim() ? '내용을 입력해주세요' : '',
  }

  const save = () => {
    setTried(true)
    if (errors.title || errors.body) return toast(errors.title || errors.body)
    const now = Date.now()
    const post: TipPost = {
      id: d.id ?? newTipId(),
      category: d.category,
      ...(d.brand ? { brand: d.brand } : {}),
      title: d.title.trim(),
      body: d.body.trim(),
      createdAt: d.createdAt ?? now,
      updatedAt: now,
    }
    saveTip(post)
    toast(d.id ? '수정했어요' : '꿀팁을 올렸어요')
    nav(`/tips/${post.id}`, { replace: true })
  }

  const chip = (on: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm font-semibold transition ${on ? 'border-chili bg-chili text-white' : 'border-line bg-surface text-ink hover:border-chili/50'}`

  return (
    <div className="mx-auto max-w-2xl">
      <BackLink />
      <h1 className="mt-2 text-2xl font-extrabold">{d.id ? '꿀팁 수정' : '꿀팁 쓰기'}</h1>

      <section className="mt-4 space-y-5 rounded-3xl border border-line bg-surface p-4 sm:p-5">
        <div>
          <p className="text-sm font-semibold">주제</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {WRITABLE.map((c) => (
              <button key={c} type="button" aria-pressed={d.category === c} onClick={() => patch({ category: c })} className={chip(d.category === c)}>
                {TIP_CATEGORIES[c].emoji} {TIP_CATEGORIES[c].label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold">매장</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" aria-pressed={!d.brand} onClick={() => patch({ brand: undefined })} className={chip(!d.brand)}>
              공통
            </button>
            {(Object.keys(BRANDS) as Brand[]).map((b) => (
              <button key={b} type="button" aria-pressed={d.brand === b} onClick={() => patch({ brand: b })} className={chip(d.brand === b)}>
                {BRANDS[b].name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="tip-title" className="text-sm font-semibold">
            제목
          </label>
          <input
            id="tip-title"
            value={d.title}
            maxLength={MAX_TITLE}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="예) 버섯탕 다 먹고 밥 말아 먹기"
            aria-invalid={tried && !!errors.title}
            className="mt-1 w-full rounded-2xl border border-line bg-bg px-4 py-3 outline-none focus:border-chili aria-invalid:border-chili"
          />
          <p className="mt-1 text-right text-xs text-muted">
            {d.title.length}/{MAX_TITLE}
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="tip-body" className="text-sm font-semibold">
              내용
            </label>
            <button type="button" onClick={() => setPreview(!preview)} className="text-sm font-semibold text-chili">
              {preview ? '편집하기' : '미리보기'}
            </button>
          </div>
          {preview ? (
            <div className="mt-1 min-h-60 rounded-2xl border border-line bg-bg p-4">
              {d.body.trim() ? <TipBody body={d.body} /> : <p className="text-sm text-muted">내용이 비어 있어요</p>}
            </div>
          ) : (
            <textarea
              id="tip-body"
              value={d.body}
              maxLength={MAX_BODY}
              onChange={(e) => patch({ body: e.target.value })}
              rows={12}
              placeholder={'## 소제목\n- 목록은 하이픈으로\n1. 순서는 숫자로\n\n빈 줄로 문단을 나눠요.'}
              aria-invalid={tried && !!errors.body}
              className="mt-1 w-full resize-y rounded-2xl border border-line bg-bg px-4 py-3 leading-relaxed outline-none focus:border-chili aria-invalid:border-chili"
            />
          )}
          <p className="mt-1 flex justify-between text-xs text-muted">
            <span>「## 소제목」 「- 목록」 「1. 순서」 서식을 쓸 수 있어요</span>
            <span>
              {d.body.length}/{MAX_BODY}
            </span>
          </p>
        </div>

        <p className="rounded-2xl bg-surface-2 px-4 py-3 text-xs text-muted">지금은 내가 쓴 글이 이 기기에만 저장돼요. 다른 기기나 다른 사람에게는 보이지 않아요.</p>

        <button type="button" onClick={save} className="w-full rounded-2xl bg-chili px-4 py-3.5 font-bold text-white">
          {d.id ? '수정 완료' : '올리기'}
        </button>
      </section>
    </div>
  )
}
