/** 소스별 익명 댓글 (api/comments.js) */
export interface SauceComment {
  id: string
  nick: string
  body: string
  createdAt: number
}

export type CommentsState =
  | { status: 'loading' }
  | { status: 'ready'; comments: SauceComment[] }
  /** 서버 저장소가 아직 연결되지 않았거나(로컬 개발 포함) 응답이 이상할 때 */
  | { status: 'unavailable' }

const ERRORS: Record<string, string> = {
  empty_body: '내용을 입력해 주세요.',
  bad_password: '삭제 비밀번호는 4~30자로 입력해 주세요.',
  rate_limited: '잠시 후 다시 시도해 주세요. (1분에 3개까지)',
  wrong_password: '비밀번호가 맞지 않아요.',
  not_found: '이미 삭제된 댓글이에요.',
  not_configured: '댓글 기능을 준비 중이에요.',
}

async function call(method: string, body?: unknown, query = '') {
  const res = await fetch(`/api/comments${query}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const type = res.headers.get('content-type') ?? ''
  // 로컬 vite 개발 서버는 /api 요청에 index.html을 돌려준다
  if (!type.includes('application/json')) throw new Error('not_configured')
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error ?? 'failed')
  return data
}

export async function fetchComments(sauce: string): Promise<CommentsState> {
  try {
    const data = await call('GET', undefined, `?sauce=${encodeURIComponent(sauce)}`)
    return Array.isArray(data.comments) ? { status: 'ready', comments: data.comments } : { status: 'unavailable' }
  } catch {
    return { status: 'unavailable' }
  }
}

export async function postComment(sauce: string, nick: string, body: string, password: string): Promise<SauceComment> {
  const data = await call('POST', { sauce, nick, body, password })
  return data.comment
}

export async function deleteComment(sauce: string, id: string, password: string) {
  await call('DELETE', { sauce, id, password })
}

export function commentError(e: unknown) {
  const code = e instanceof Error ? e.message : ''
  return ERRORS[code] ?? '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.'
}
