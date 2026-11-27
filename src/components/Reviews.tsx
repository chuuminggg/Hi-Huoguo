import { useState, type FormEvent } from 'react'
import Collapsible from './Collapsible'
import { useToast } from './Toast'
import { commentError, deleteComment, postComment, type CommentsState, type SauceComment } from '../lib/comments'
import type { RecipeDetail } from '../types'

const dateFmt = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' })

interface Props {
  sauceId: string
  review?: RecipeDetail['review']
  state: CommentsState
  onChange: (next: SauceComment[]) => void
}

export default function Reviews({ sauceId, review, state, onChange }: Props) {
  const comments = state.status === 'ready' ? state.comments : []
  return (
    <div className="grid gap-4">
      {review && <PinnedReview review={review} />}

      <section className="rounded-3xl border border-line bg-surface p-4 sm:p-5">
        <h2 className="text-lg font-bold">
          익명 리뷰 {state.status === 'ready' && <span className="text-muted">{comments.length}</span>}
        </h2>
        <p className="text-sm text-muted">로그인 없이 남길 수 있어요. 삭제할 때 쓸 비밀번호만 정해 주세요.</p>

        {state.status === 'loading' && <p className="mt-6 text-center text-sm text-muted">불러오는 중…</p>}
        {state.status === 'unavailable' && (
          <p className="mt-4 rounded-2xl bg-surface-2 px-4 py-6 text-center text-sm text-muted">💬 댓글 기능을 준비 중이에요. 곧 열릴 예정이에요!</p>
        )}
        {state.status === 'ready' && (
          <>
            <CommentForm sauceId={sauceId} onPosted={(c) => onChange([c, ...comments])} />
            {comments.length === 0 ? (
              <p className="mt-6 text-center text-sm text-muted">아직 리뷰가 없어요. 첫 리뷰를 남겨 주세요.</p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {comments.map((c) => (
                  <CommentItem key={c.id} sauceId={sauceId} c={c} onDeleted={() => onChange(comments.filter((x) => x.id !== c.id))} />
                ))}
              </ul>
            )}
          </>
        )}
      </section>
    </div>
  )
}

function PinnedReview({ review }: { review: NonNullable<RecipeDetail['review']> }) {
  return (
    <section className="rounded-3xl border-2 border-chili/30 bg-chili-soft/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-chili px-2.5 py-1 text-xs font-bold text-white">📌 운영자 후기</span>
        <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-bold text-chili">❤️ 주인장 최애소스</span>
      </div>
      <h2 className="mt-2 text-lg font-bold">{review.title}</h2>
      <Collapsible className="mt-2">
        <div className="space-y-2 text-sm leading-relaxed">
          {review.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <p className="text-xs text-muted">— {review.by}</p>
        </div>
      </Collapsible>
    </section>
  )
}

const input = 'w-full rounded-2xl border border-line bg-bg px-3 py-2.5 text-[15px] outline-none placeholder:text-muted focus:border-chili'

function CommentForm({ sauceId, onPosted }: { sauceId: string; onPosted: (c: SauceComment) => void }) {
  const toast = useToast()
  const [nick, setNick] = useState('')
  const [body, setBody] = useState('')
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!body.trim()) return toast('내용을 입력해 주세요')
    if (pw.length < 4) return toast('삭제 비밀번호는 4자 이상이에요')
    setBusy(true)
    try {
      onPosted(await postComment(sauceId, nick, body, pw))
      setBody('')
      toast('리뷰를 남겼어요')
    } catch (err) {
      toast(commentError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 grid gap-2">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={500}
        rows={3}
        placeholder="직접 만들어 먹어 본 후기, 바꿔 본 비율 등을 남겨 주세요"
        className={`${input} resize-y`}
      />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <input value={nick} onChange={(e) => setNick(e.target.value)} maxLength={20} placeholder="닉네임 (선택)" className={input} />
        <input
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          maxLength={30}
          placeholder="삭제 비밀번호"
          autoComplete="new-password"
          className={input}
        />
        <button
          type="submit"
          disabled={busy}
          className="col-span-2 rounded-2xl bg-chili px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50 sm:col-span-1"
        >
          {busy ? '등록 중…' : '등록'}
        </button>
      </div>
      <p className="text-right text-xs text-muted tabular-nums">{body.length}/500</p>
    </form>
  )
}

function CommentItem({ sauceId, c, onDeleted }: { sauceId: string; c: SauceComment; onDeleted: () => void }) {
  const toast = useToast()
  const [asking, setAsking] = useState(false)
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)

  const remove = async (e: FormEvent) => {
    e.preventDefault()
    if (!pw) return
    setBusy(true)
    try {
      await deleteComment(sauceId, c.id, pw)
      toast('삭제했어요')
      onDeleted()
    } catch (err) {
      toast(commentError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="py-3">
      <div className="flex items-center gap-2 text-sm">
        <span className="font-bold">{c.nick}</span>
        <span className="text-xs text-muted">{dateFmt.format(c.createdAt)}</span>
        <button type="button" onClick={() => setAsking((v) => !v)} className="ml-auto text-xs font-medium text-muted underline">
          {asking ? '취소' : '삭제'}
        </button>
      </div>
      <Collapsible className="mt-1">
        <p className="text-sm leading-relaxed break-words whitespace-pre-line">{c.body}</p>
      </Collapsible>
      {asking && (
        <form onSubmit={remove} className="mt-2 flex gap-2">
          <input
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="삭제 비밀번호"
            autoComplete="off"
            autoFocus
            className={`${input} py-2 text-sm`}
          />
          <button type="submit" disabled={busy || !pw} className="shrink-0 rounded-2xl border border-line px-4 text-sm font-bold disabled:opacity-50">
            확인
          </button>
        </form>
      )}
    </li>
  )
}
